/**
 * حالة التطبيق — من الخادم، لا من المتصفح.
 *
 * كل شيء في قاعدة بيانات على الخادم: المحادثات والرسائل والمشاريع والملفات.
 * فالمتصفح واجهة عرض فقط، ويمكن قراءة كل شيء وتعديله عبر API.
 *
 * والكتابة **متفائلة**: الواجهة تتحدّث فورًا ثم يُرسل الطلب، فإن فشل رُوجع
 * التغيير وأُبلغ المستخدم. فالنقر لا ينتظر الشبكة.
 *
 * والبثّ يُجمَّع: النص يُحدَّث محليًا مع كل وصول، ويُرسل للخادم كل ٤٠٠ ملي
 * ثانية وعند الانتهاء — لأن إرسال كل حرف يعني مئات الطلبات في الرد الواحد.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export type Role = 'user' | 'assistant' | 'system';

/** استهلاك الردّ — يُخزَّن معه فيُعرف ثمنه لاحقًا */
export interface MsgUsage {
  prompt_tokens?: number;
  completion_tokens?: number;
  cache_read_input_tokens?: number;
  prompt_tokens_details?: { cached_tokens?: number };
  completion_tokens_details?: { reasoning_tokens?: number };
}

export interface Citation {
  title: string;
  url?: string;
  host?: string;
}

/** نسخة كاملة من ردّ مساعد — للتنقل بين الردود المتولّدة */
export interface MessageVariant {
  content: string;
  reasoning?: string;
  citations?: Citation[];
  usage?: MsgUsage;
  stopped?: boolean;
  model?: string;
  createdAt: number;
}

export interface Message {
  id: string;
  role: Role;
  content: string;
  reasoning?: string;
  createdAt: number;
  streaming?: boolean;
  error?: string;
  errorKind?: 'chat' | 'search' | 'image';
  stopped?: boolean;
  citations?: Citation[];
  model?: string;
  image?: string;
  /** تقييم المستخدم للردّ — يُحفظ على الخادم */
  feedback?: 'up' | 'down';
  /** الردود البديلة لنفس الدور، وما المعروض منها */
  variants?: MessageVariant[];
  variantIndex?: number;
  /** نصّ الملفّات المرفقة — يُحفظ ليصل النموذج في كل دور */
  context?: string;
  /** ملفات أُرفقت بالرسالة — تبقى بعد إعادة التحميل */
  files?: LibraryItem[];
  /** استهلاك هذا الردّ من النموذج */
  usage?: MsgUsage;
}

export interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  projectId?: string | null;
  temporary?: boolean;
  pinned?: boolean;
}

export interface Project {
  id: string;
  name: string;
  /** تعليمات تُضاف إلى سياق كل محادثة داخل المشروع */
  instructions?: string;
  createdAt: number;
}

export interface LibraryItem {
  id: string;
  name: string;
  mime?: string;
  size: number;
  kind: 'image' | 'file';
  source?: 'upload' | 'generated';
  url: string;
  createdAt: number;
}

export type Theme = 'dark' | 'light' | 'auto';

export interface AppState {
  theme: Theme;
  /** المحادثة المفتوحة */
  activeId: string | null;
  /** المسار المعروض */
  view: 'chat' | 'library' | 'project' | 'image' | 'images' | 'scheduled' | 'plugins' | 'codex' | 'explore';
  viewArg: string | null;
  signedIn: boolean;
  email: string;
  temporary: boolean;
  tempConv: Conversation | null;
  conversations: Conversation[];
  archived: Conversation[];
  projects: Project[];
  files: LibraryItem[];
  model: string;
  ready: boolean;
  offline?: string;
}

const API = '/api';

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  const r = await fetch(API + path, {
    method,
    headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const text = await r.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    throw new Error(`${method} ${path} — ردّ غير مفهوم`);
  }
  if (!r.ok) {
    const msg = (data as { error?: { message?: string } })?.error?.message || `HTTP ${r.status}`;
    throw new Error(msg);
  }
  /* علامة للتبويبات الأخرى: تغيّرت البيانات، فأعد الجلب بدل انتظار التركيز. */
  if (method !== 'GET') {
    try { localStorage.setItem('gpt5.sync', String(Date.now())); } catch {}
  }
  return data as T;
}

const syncUrl = (path: string) => {
  try {
    if (window.location.pathname !== path) window.history.pushState({}, '', path);
  } catch {}
};

const PAGE_VIEWS = ['library', 'images', 'scheduled', 'plugins', 'codex', 'explore'] as const;
type PageView = (typeof PAGE_VIEWS)[number];

/** المسار → الصفحة. تُستخدم عند الإقلاع وعند الرجوع/التقدّم لا عند النقر فقط. */
export function routeFromPath(pathname: string): { view: PageView | 'project'; arg: string | null } | null {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const page = /^\/(library|images|scheduled|plugins|codex|explore)$/.exec(path);
  if (page) return { view: page[1] as PageView, arg: null };
  const project = /^\/project\/([^/]+)$/.exec(path);
  if (project) {
    try {
      return { view: 'project', arg: decodeURIComponent(project[1]) };
    } catch {
      return { view: 'project', arg: project[1] };
    }
  }
  return null;
}

export function pathFromView(view: AppState['view'], arg: string | null): string {
  if (view === 'project' && arg) return `/project/${encodeURIComponent(arg)}`;
  if ((PAGE_VIEWS as readonly string[]).includes(view)) return `/${view}`;
  return '/';
}

export const uid = (p = 'id'): string =>
  `${p}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

export function useStore() {
  const [state, setState] = useState<AppState>({
    theme: (typeof localStorage !== 'undefined' ? (localStorage.getItem('gpt5.theme') as Theme) : null) || 'auto',
    activeId: null,
    /* المسار المباشر هو المصدر: فتح /library يعرض المكتبة لا الرئيسية. */
    view: (typeof location !== 'undefined' ? routeFromPath(location.pathname)?.view : null) ?? 'chat',
    viewArg: (typeof location !== 'undefined' ? routeFromPath(location.pathname)?.arg : null) ?? null,
    signedIn: typeof localStorage !== 'undefined' ? localStorage.getItem('gpt5.signedIn') !== '0' : true,
    email: (typeof localStorage !== 'undefined' ? localStorage.getItem('gpt5.email') : null) || 'hello@interactionfaction.com',
    temporary: false,
    tempConv: null,
    conversations: [],
    archived: [],
    projects: [],
    files: [],
    model: '',
    ready: false,
  });

  const patch = useCallback((fn: (s: AppState) => AppState) => setState(fn), []);
  const errors = useRef<((m: string) => void) | null>(null);

  /* ————— التحميل الأول ————— */
  const load = useCallback(async () => {
    try {
      const s = await req<{
        conversations: Conversation[];
        projects: Project[];
        files: LibraryItem[];
        model: string;
      }>('GET', '/state');
      const archived = await req<Conversation[]>('GET', '/archived').catch(() => []);
      patch((prev) => ({
        ...prev,
        conversations: (s.conversations || []).map((c) => ({ ...c, messages: c.messages ?? [] })),
        archived: (archived || []).map((c) => ({ ...c, messages: c.messages ?? [] })),
        projects: s.projects || [],
        files: s.files || [],
        model: s.model || prev.model,
        ready: true,
        offline: undefined,
      }));
    } catch (e) {
      patch((prev) => ({ ...prev, ready: true, offline: (e as Error).message }));
    }
  }, [patch]);

  useEffect(() => {
    void load();
  }, [load]);

  /*
   * عند العودة إلى التبويب، أعد جلب الحالة.
   * التبويبات لا تتشارك الذاكرة، لكن الخادم هو المصدر؛ فالتبويب الآخر
   * يرى ما أُنشئ أو حُذف في مكان آخر دون بناء ناقل أحداث منفصل.
   */
  useEffect(() => {
    const refresh = () => { if (document.visibilityState === 'visible') void load(); };
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, [load]);

  /*
   * مزامنة التبويبات: كل طلب كتابة يضع علامة `gpt5.sync`، والتبويبات
   * الأخرى تسمع حدث `storage` وتعيد الجلب بعد مهلة قصيرة.
   */
  useEffect(() => {
    let timer = 0;
    const onStorage = (e: StorageEvent) => {
      if (e.key !== 'gpt5.sync') return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => void load(), 200);
    };
    window.addEventListener('storage', onStorage);
    return () => { window.clearTimeout(timer); window.removeEventListener('storage', onStorage); };
  }, [load]);

  const active = useMemo(() => {
    if (state.tempConv) return state.tempConv;
    return state.conversations.find((c) => c.id === state.activeId) ?? null;
  }, [state.tempConv, state.conversations, state.activeId]);

  /* ————— المحادثات ————— */
  const patchConversation = useCallback(
    (id: string, fn: (c: Conversation) => Conversation) =>
      patch((s) =>
        s.tempConv?.id === id
          ? { ...s, tempConv: fn(s.tempConv) }
          : { ...s, conversations: s.conversations.map((c) => (c.id === id ? fn(c) : c)) },
      ),
    [patch],
  );

  const patchMessage = useCallback(
    (convId: string, msgId: string, fn: (m: Message) => Message) =>
      patchConversation(convId, (c) => ({
        ...c,
        messages: c.messages.map((m) => (m.id === msgId ? fn(m) : m)),
      })),
    [patchConversation],
  );

  const api = useMemo(
    () => ({
      async newChat(projectId: string | null = null, temporary = false): Promise<string> {
        /*
         * إن كانت المفتوحة فارغة بالفعل فلا ننشئ أخرى.
         * وكان كل ضغط يُضيف محادثة فارغة، فيمتلئ الشريط بعشرات «New chat»
         * لا معنى لها — وهذا ما يفعله ChatGPT: الضغط وأنت في فارغة لا يفعل شيئًا.
         */
        {
        const c0 = state.tempConv ?? state.conversations.find((c) => c.id === state.activeId);
        if (!temporary && c0 && c0.messages.length === 0 && !c0.projectId && !c0.pinned) {
          patch((s) => ({ ...s, temporary: false, tempConv: null, view: 'chat', viewArg: null }));
          return c0.id;
        }
        }

        const local: Conversation = {
          id: uid('c'),
          title: temporary ? 'Temporary chat' : 'New chat',
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
          projectId,
          temporary,
        };
        /* المؤقتة لا تُرسل للخادم إلا عند أول رسالة */
        if (temporary) {
          patch((s) => ({ ...s, temporary: true, tempConv: local, view: 'chat', viewArg: null }));
          return local.id;
        }
        patch((s) => ({ ...s, temporary: false, tempConv: null, activeId: local.id, view: 'chat', viewArg: null }));
        if (!projectId) syncUrl('/');
        try {
          const saved = await req<Conversation>('POST', '/conversations', { id: local.id, title: local.title, projectId, model: state.model });
          /*
           * الخادم يُعيد المحادثة بلا رسائل — وهي فارغة عند الإنشاء.
           * لكن الاستبدال الأعمى كان يُسقط `messages` فينهار العرض عند أول
           * تكرار عليها. فنحتفظ بما هو موجود محليًا.
           */
          patch((s) => {
            const existing = s.conversations.find((c) => c.id === local.id);
            return {
              ...s,
              conversations: [
                { ...saved, messages: saved.messages ?? existing?.messages ?? [] },
                ...s.conversations.filter((c) => c.id !== local.id),
              ],
            };
          });
        } catch (e) {
          errors.current?.((e as Error).message);
        }
        return local.id;
      },

      openChat(id: string) {
        patch((s) => ({ ...s, temporary: false, tempConv: null, activeId: id, view: 'chat', viewArg: null }));
        syncUrl(`/c/${id}`);
      },
      closeChat() {
        patch((s) => ({ ...s, activeId: null }));
        syncUrl('/');
      },

      async renameChat(id: string, title: string) {
        patchConversation(id, (c) => ({ ...c, title }));
        try {
          await req('PATCH', `/conversations/${id}`, { title });
        } catch (e) {
          errors.current?.((e as Error).message);
        }
      },

      async deleteChat(id: string) {
        if (state.tempConv?.id === id) {
          patch((s) => ({ ...s, tempConv: null, temporary: false }));
          return;
        }
        patch((s) => ({
          ...s,
          conversations: s.conversations.filter((c) => c.id !== id),
          activeId: s.activeId === id ? null : s.activeId,
        }));
        try {
          await req('DELETE', `/conversations/${id}`);
        } catch (e) {
          errors.current?.((e as Error).message);
        }
      },

      async archiveChat(id: string, archived: boolean) {
        patch((s) => ({
          ...s,
          conversations: s.conversations.filter((c) => c.id !== id),
          activeId: s.activeId === id ? null : s.activeId,
        }));
        try {
          await req('PATCH', `/conversations/${id}`, { archived });
          await load();
        } catch (e) {
          errors.current?.((e as Error).message);
        }
      },

      async togglePin(id: string) {
        const cur = state.conversations.find((c) => c.id === id);
        const pinned = !cur?.pinned;
        patchConversation(id, (c) => ({ ...c, pinned }));
        try {
          await req('PATCH', `/conversations/${id}`, { pinned });
        } catch (e) {
          errors.current?.((e as Error).message);
        }
      },

      async moveToProject(id: string, projectId: string | null) {
        patchConversation(id, (c) => ({ ...c, projectId }));
        try {
          await req('PATCH', `/conversations/${id}`, { projectId });
        } catch (e) {
          errors.current?.((e as Error).message);
        }
      },

      /* ————— الرسائل ————— */
      async addMessage(convId: string, m: Omit<Message, 'id' | 'createdAt'>): Promise<string> {
        const id = uid('m');
        const full: Message = { ...m, id, createdAt: Date.now() };
        patchConversation(convId, (c) => {
          const msgs = [...c.messages, full];
          const firstUser = msgs.find((x) => x.role === 'user');
          const t = c.title === 'New chat' || c.title === 'Temporary chat';
          const firstText = firstUser ? (firstUser.content.trim() || firstUser.files?.[0]?.name || '') : '';
          const title = t && firstUser ? firstText.replace(/\s+/g, ' ').trim().slice(0, 42) : c.title;
          return { ...c, messages: msgs, title: c.temporary ? c.title : title, updatedAt: Date.now() };
        });

        /* المحادثة المؤقتة تُنشأ على الخادم عند أول رسالة، وتُعلَّم مؤقتة */
        if (state.tempConv?.id === convId) {
          try {
            await req('POST', '/conversations', { id: convId, title: 'Temporary chat', temporary: true });
          } catch {
            /* تُحفظ محليًا على الأقل */
          }
        }

        try {
          const saved = await req<Message>('POST', `/conversations/${convId}/messages`, {
            id,
            role: m.role,
            content: m.content,
            image: m.image,
            files: m.files,
            context: m.context,
            errorKind: m.errorKind,
            model: m.model,
          });
          return saved?.id || id;
        } catch (e) {
          errors.current?.((e as Error).message);
          return id;
        }
      },

      patchMessage,

      async createShare(id: string): Promise<string | null> {
        try {
          const r = await req<{ token: string }>('POST', `/conversations/${id}/share`);
          return r.token || null;
        } catch (e) {
          errors.current?.((e as Error).message);
          return null;
        }
      },

      async revokeShare(token: string): Promise<boolean> {
        try {
          await req('DELETE', `/shares/${token}`);
          return true;
        } catch (e) {
          errors.current?.((e as Error).message);
          return false;
        }
      },

      /** يُرسل النص المتراكم للخادم — يُستدعى دوريًا وعند الانتهاء */
      async flushMessage(convId: string, msgId: string, m: Message) {
        try {
          await req('PATCH', `/conversations/${convId}/messages/${msgId}`, {
            content: m.content,
            reasoning: m.reasoning ?? null,
            error: m.error ?? null,
            errorKind: m.errorKind ?? null,
            stopped: !!m.stopped,
            citations: m.citations ?? null,
            usage: m.usage ?? null,
            image: m.image ?? null,
            ...(m.variants !== undefined ? { variants: m.variants, variantIndex: m.variantIndex ?? 0 } : {}),
          });
        } catch (e) {
          errors.current?.((e as Error).message);
        }
      },

      async setMessageContext(convId: string, msgId: string, context: string) {
        patchMessage(convId, msgId, (m) => ({ ...m, context }));
        try {
          await req('PATCH', `/conversations/${convId}/messages/${msgId}`, { context });
        } catch (e) {
          errors.current?.((e as Error).message);
        }
      },

      async saveVariants(convId: string, msgId: string, variants: MessageVariant[], variantIndex: number) {
        patchMessage(convId, msgId, (m) => ({ ...m, variants, variantIndex }));
        try {
          await req('PATCH', `/conversations/${convId}/messages/${msgId}`, { variants, variantIndex });
        } catch (e) {
          errors.current?.((e as Error).message);
        }
      },

      async setVariant(convId: string, msgId: string, index: number) {
        const conv = state.conversations.find((c) => c.id === convId);
        const msg = conv?.messages.find((m) => m.id === msgId);
        const v = msg?.variants?.[index];
        if (!v) return;
        patchMessage(convId, msgId, (m) => ({
          ...m,
          content: v.content,
          reasoning: v.reasoning,
          citations: v.citations,
          usage: v.usage,
          stopped: v.stopped,
          error: undefined,
          variantIndex: index,
        }));
        try {
          await req('PATCH', `/conversations/${convId}/messages/${msgId}`, {
            content: v.content,
            reasoning: v.reasoning ?? null,
            citations: v.citations ?? null,
            usage: v.usage ?? null,
            stopped: !!v.stopped,
            error: null,
            variants: msg!.variants,
            variantIndex: index,
          });
        } catch (e) {
          errors.current?.((e as Error).message);
        }
      },

      async setFeedback(convId: string, msgId: string, feedback: 'up' | 'down') {
        patchMessage(convId, msgId, (m) => ({ ...m, feedback }));
        try {
          await req('PATCH', `/conversations/${convId}/messages/${msgId}`, { feedback });
        } catch (e) {
          errors.current?.((e as Error).message);
        }
      },

      async editMessageAndTruncate(convId: string, msgId: string, content: string) {
        patchConversation(convId, (c) => {
          const i = c.messages.findIndex((m) => m.id === msgId);
          if (i < 0) return c;
          return { ...c, messages: c.messages.slice(0, i + 1).map((m) => (m.id === msgId ? { ...m, content } : m)) };
        });
        try {
          await req('PATCH', `/conversations/${convId}/messages/${msgId}`, { content });
          await req('DELETE', `/conversations/${convId}/messages?after=${encodeURIComponent(msgId)}`);
        } catch (e) {
          errors.current?.((e as Error).message);
        }
      },

      async removeMessagesFrom(convId: string, msgId: string) {
        patchConversation(convId, (c) => {
          const i = c.messages.findIndex((m) => m.id === msgId);
          return i < 0 ? c : { ...c, messages: c.messages.slice(0, i) };
        });
        try {
          await req('DELETE', `/conversations/${convId}/messages?from=${encodeURIComponent(msgId)}`);
        } catch (e) {
          errors.current?.((e as Error).message);
        }
      },

      /* ————— المشاريع ————— */
      async newProject(name: string): Promise<string> {
        const id = uid('p');
        const local: Project = { id, name: name || 'New project', createdAt: Date.now() };
        patch((s) => ({ ...s, projects: [...s.projects, local] }));
        try {
          await req('POST', '/projects', { id, name: local.name });
        } catch (e) {
          errors.current?.((e as Error).message);
        }
        return id;
      },

      async renameProject(id: string, name: string) {
        patch((s) => ({ ...s, projects: s.projects.map((p) => (p.id === id ? { ...p, name } : p)) }));
        try {
          await req('PATCH', `/projects/${id}`, { name });
        } catch (e) {
          errors.current?.((e as Error).message);
        }
      },

      async saveProjectInstructions(id: string, instructions: string) {
        patch((s) => ({ ...s, projects: s.projects.map((p) => (p.id === id ? { ...p, instructions } : p)) }));
        try {
          await req('PATCH', `/projects/${id}`, { instructions });
        } catch (e) {
          errors.current?.((e as Error).message);
        }
      },

      async deleteProject(id: string) {
        patch((s) => ({
          ...s,
          projects: s.projects.filter((p) => p.id !== id),
          conversations: s.conversations.map((c) => (c.projectId === id ? { ...c, projectId: null } : c)),
        }));
        try {
          await req('DELETE', `/projects/${id}`);
        } catch (e) {
          errors.current?.((e as Error).message);
        }
      },

      /* ————— الملفات ————— */
      async uploadFile(file: File | Blob, name: string, kind: 'image' | 'file', onProgress?: (fraction: number) => void) {
        /* تُعرض فورًا بمصدر محلي، ثم يُستبدل برابط الخادم */
        const localUrl = URL.createObjectURL(file);
        const tempId = uid('f');
        patch((s) => ({
          ...s,
          files: [
            { id: tempId, name, size: file.size, kind, url: localUrl, createdAt: Date.now(), mime: file.type } as LibraryItem,
            ...s.files,
          ],
        }));
        try {
          const saved = await new Promise<LibraryItem>((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open('POST', `${API}/files?name=${encodeURIComponent(name)}&kind=${kind}`);
            xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream');
            xhr.upload.onprogress = (e) => {
              if (e.lengthComputable && e.total > 0) onProgress?.(e.loaded / e.total);
            };
            xhr.onload = () => {
              let data: unknown = null;
              try { data = JSON.parse(xhr.responseText); } catch { /* ليس JSON */ }
              if (xhr.status >= 200 && xhr.status < 300 && data) {
                resolve(data as LibraryItem);
              } else {
                const msg = (data as { error?: { message?: string } } | null)?.error?.message || `HTTP ${xhr.status}`;
                reject(new Error(msg));
              }
            };
            xhr.onerror = () => reject(new Error('network error'));
            xhr.onabort = () => reject(new Error('upload cancelled'));
            xhr.send(file);
          });
          patch((s) => ({ ...s, files: s.files.map((f) => (f.id === tempId ? saved : f)) }));
          onProgress?.(1);
          return saved;
        } catch (e) {
          patch((s) => ({ ...s, files: s.files.filter((f) => f.id !== tempId) }));
          errors.current?.((e as Error).message);
          return null;
        }
      },

      async removeFile(id: string) {
        patch((s) => ({ ...s, files: s.files.filter((f) => f.id !== id) }));
        try {
          await req('DELETE', `/files/${id}`);
        } catch {
          /* تُزال محليًا على الأقل */
        }
      },

      async generateImage(prompt: string, signal?: AbortSignal) {
        const r = await fetch(`${API}/images/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt }),
          signal,
        });
        const text = await r.text();
        let data: unknown = null;
        try { data = JSON.parse(text); } catch { /* نصّ خام */ }
        if (!r.ok) {
          const err = (data as { error?: string | { message?: string } } | null)?.error;
          const msg = (typeof err === 'string' ? err : err?.message) || text.slice(0, 200) || `HTTP ${r.status}`;
          throw new Error(msg);
        }
        const saved = data as LibraryItem;
        patch((s) => ({ ...s, files: [saved, ...s.files.filter((f) => f.id !== saved.id)] }));
        return saved;
      },

      /* ————— الحساب والوضع ————— */
      setTheme(t: Theme) {
        patch((s) => ({ ...s, theme: t }));
        try {
          localStorage.setItem('gpt5.theme', t);
        } catch {
          /* — */
        }
      },

      signIn(email = 'hello@interactionfaction.com') {
        patch((s) => ({ ...s, signedIn: true, email }));
        try {
          localStorage.setItem('gpt5.signedIn', '1');
          localStorage.setItem('gpt5.email', email);
        } catch {
          /* — */
        }
      },
      signOut() {
        patch((s) => ({ ...s, signedIn: false }));
        try {
          localStorage.setItem('gpt5.signedIn', '0');
        } catch {
          /* — */
        }
      },
      setTemporary(on: boolean) {
        patch((s) => ({ ...s, temporary: on, tempConv: on ? s.tempConv : null }));
      },
      endTemporary() {
        patch((s) => ({ ...s, temporary: false, tempConv: null, activeId: null }));
      },

      /* ————— تنقّل ————— */
      go(
        view: 'chat' | 'library' | 'project' | 'image' | 'images' | 'scheduled' | 'plugins' | 'codex' | 'explore',
        arg: string | null = null,
      ) {
        syncUrl(pathFromView(view, arg));
        patch((s) => ({ ...s, view, viewArg: arg }));
      },
      /** تبديل الصفحة من عنوان المتصفح من غير إضافة سجل جديد. */
      setView(view: AppState['view'], arg: string | null = null) {
        patch((s) => ({ ...s, view, viewArg: arg }));
      },
      reload: load,

      /** يستقبل دالة إبلاغ عن الأخطاء من الواجهة */
      onError(fn: (m: string) => void) {
        errors.current = fn;
      },
    }),
    [patch, patchConversation, patchMessage, state.conversations, state.model, state.tempConv, state.activeId, load],
  );

  return { state, active, ...api };
}

export type Store = ReturnType<typeof useStore>;
