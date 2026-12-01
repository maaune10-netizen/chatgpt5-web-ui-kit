import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ComposerTool } from '../lib/toolRegistry';
import { Images } from './Images';
import { Scheduled } from './Scheduled';
import { PluginsPage } from './Plugins';
import { VoiceMode } from './VoiceMode';
import { SketchPad } from './SketchPad';
import { LibraryPicker } from './LibraryPicker';
import { ProjectPicker } from './ProjectPicker';

const draftKey = (id?: string | null) => `gpt5.draft.${id || 'new'}`;
import { TempChatModal } from './TempChatModal';
import { NewProjectModal, type ProjectMeta } from './NewProjectModal';
import { Icon } from './Icon';
import { LiveIcon } from './LiveIcon';
import { Sidebar, ChatMenu } from './Sidebar';
import { Composer } from './Composer';
import { NewChat } from './NewChat';
import { Tip } from './ui';
import { MessageRow } from './Message';
import { AccountMenu } from './AccountMenu';
import { SettingsPage } from './SettingsPage';
import { ProfilePage } from './ProfilePage';
import { SharedPage } from './SharedPage';
import { copyText } from '../lib/clipboard';
import { LoginModal, SearchModal, ShareModal } from './Modals';
import { LoginPage } from './Auth';
import { UpgradePage } from './Upgrade';
import { Library, ImageViewer, FileViewer, ProjectPage } from './Library';
import { GenUIContext, GenUIPanel, preloadGenUI } from './genui-shared';
import { NotBuilt } from './NotBuilt';
import { useStore, routeFromPath, type Citation, type LibraryItem, type Message, type MessageVariant } from './store';
import { useAccount } from '../lib/accountStore';
import { C, L } from '../lib/tokens';
import { ChatStream, loadConfig, saveConfig, isConfigured, type Config, type ChatMessage } from '../lib/llm';
import { exhaustedByThinking, type Usage } from '../lib/models';
import { useMenuKeys } from '../lib/useMenuKeys';

/**
 * يستخرج المصادر من نصّ الرد.
 * التصميم يعرض «Sources» بأقراص مرقّمة، ولا يعطيها النموذج في حقل مستقل.
 */
function citationsFrom(text: string): Citation[] {
  const seen = new Set<string>();
  const out: Citation[] = [];
  for (const m of text.matchAll(/\[([^\]]{2,80})\]\((https?:\/\/[^)]+)\)/g)) {
    const url = m[2];
    if (seen.has(url)) continue;
    seen.add(url);
    let host = url;
    try {
      host = new URL(url).hostname.replace(/^www\./, '');
    } catch {
      /* رابط غير صالح */
    }
    out.push({ title: m[1], url, host });
    if (out.length >= 8) break;
  }
  return out;
}

/** `/settings` أو `/settings/account` → اسم القسم؛ وأي مسار آخر → null */
function settingsSectionFromPath(): string | null {
  const m = /^\/settings(?:\/([^/]+))?\/?$/.exec(location.pathname);
  return m ? m[1] || 'account' : null;
}

export function ChatApp({
  theme = 'dark',
  onTheme = () => {},
}: {
  theme?: 'dark' | 'light' | 'auto';
  onTheme?: (t: 'dark' | 'light' | 'auto') => void;
} = {}) {
  useMenuKeys();
  const store = useStore();
  const account = useAccount();
  const handle = account.username.replace('@', '');
  const { state } = store;
  const signedIn = state.signedIn;
  const authPage = /^\/auth\/login\/?$/.test(location.pathname);

  const [collapsed, setCollapsed] = useState(() => { try { return localStorage.getItem('gpt5.sidebar.collapsed') === '1'; } catch { return false; } });
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [tempPromptOpen, setTempPromptOpen] = useState(false);
  const [projectOpen, setProjectOpen] = useState(false);
  const [projectMoveId, setProjectMoveId] = useState<string | null>(null);
  const [shareToast, setShareToast] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  /*
   * الشاشات الضيّقة: الشريط يصير درجًا منسدلًا لا عمودًا.
   * وكان يبقى 260 مثبّتًا فيضغط المحتوى ويُظهر تمريرًا أفقيًا.
   */
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const on = () => setNarrow(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  /* على الضيّق يبدأ الشريط مخفيًا */
  useEffect(() => {
    if (narrow) setCollapsed(true);
  }, [narrow]);
  useEffect(() => {
    if (narrow) setCollapsed(true);
  }, [state.view, state.activeId, narrow]);
  /*
   * عرض الشريط — يُسحب ويُحفظ.
   * منفصل عن الطيّ: الطيّ يخفيه كاملًا، والسحب يضيّقه أو يوسّعه.
   */
  const [sidebarW, setSidebarW] = useState(() => {
    const v = typeof localStorage !== 'undefined' ? Number(localStorage.getItem('gpt5.sidebar.width')) : 0;
    /* العرض المرجعي 240 (مقيس من 950 و1530) — والسحب يتقدّمه */
    return v >= 240 && v <= 480 ? v : 240;
  });
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'gpt5.sidebar.width') {
        const n = Number(e.newValue);
        if (n >= 240 && n <= 480) setSidebarW(n);
      } else if (e.key === 'gpt5.sidebar.collapsed') {
        setCollapsed(e.newValue === '1');
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  /* عرض الشريط في متغيّر — تقرأه العناصر الثابتة كي تتوسّط المحتوى لا الشاشة */
  useEffect(() => {
    document.documentElement.style.setProperty('--gpt5-sidebar-w', `${collapsed ? 52 : sidebarW}px`);
    try { localStorage.setItem('gpt5.sidebar.collapsed', collapsed ? '1' : '0'); } catch {}
  }, [sidebarW, collapsed]);

  const [input, setInput] = useState('');
  const [pendingImage, setPendingImage] = useState<string | null>(null);
  const [pendingFiles, setPendingFiles] = useState<LibraryItem[]>([]);
  const [streaming, setStreaming] = useState(false);
  const [imageBusy, setImageBusy] = useState(false);
  const [sketchOpen, setSketchOpen] = useState(false);
  const [libraryPickerOpen, setLibraryPickerOpen] = useState(false);
  const [projectPickerOpen, setProjectPickerOpen] = useState(false);
  const [errorToast, setErrorToast] = useState('');
  const [uploadStatus, setUploadStatus] = useState<{ name: string; percent: number } | null>(null);
  const [tool, setTool] = useState<ComposerTool | null>(null);
  const [accountAt, setAccountAt] = useState<DOMRect | null>(null);
  const [settingsSection, setSettingsSection] = useState<string | null>(settingsSectionFromPath);
  const [profileOpen, setProfileOpen] = useState(() => typeof location !== 'undefined' && /^\/(?:u\/|profile)/.test(location.pathname));
  const [searchOpen, setSearchOpen] = useState(false);

  const openSettings = useCallback((slug = 'account') => {
    window.history.pushState({}, '', '/settings/' + slug);
    setProfileOpen(false);
    setSettingsSection(slug);
  }, []);
  const closeSettings = useCallback(() => {
    window.history.pushState({}, '', '/');
    setSettingsSection(null);
  }, []);
  useEffect(() => {
    if (signedIn && authPage) window.location.replace('/');
  }, [signedIn, authPage]);


  useEffect(() => {
    const onPop = () => {
      setSettingsSection(settingsSectionFromPath());
      setProfileOpen(/^\/(?:u\/|profile)/.test(location.pathname));
      const route = routeFromPath(location.pathname);
      if (route) store.setView(route.view, route.arg);
      else if (location.pathname === '/' || /^\/c\/[^/]+/.test(location.pathname)) store.setView('chat', null);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const openProfile = useCallback(() => {
    window.history.pushState({}, '', `/u/${handle}`);
    setSettingsSection(null);
    setProfileOpen(true);
  }, [handle]);
  useEffect(() => {
    if (profileOpen && location.pathname === '/profile') window.history.replaceState({}, '', `/u/${handle}`);
  }, [profileOpen, handle]);
  /* أي تنقّل من الشريط يغادر البروفايل — كما يفعل الموقع. */
  useEffect(() => {
    if (!profileOpen) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Element | null;
      if (!t || !t.closest('aside')) return;
      if (t.closest('[aria-label="Open profile menu"]')) return;
      setProfileOpen(false);
      if (/^\/(?:u\/|profile)/.test(location.pathname)) window.history.pushState({}, '', '/');
    };
    document.addEventListener('mousedown', onDown, true);
    return () => document.removeEventListener('mousedown', onDown, true);
  }, [profileOpen]);
  const [shareFor, setShareFor] = useState<string | null>(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [headerMenuAt, setHeaderMenuAt] = useState<DOMRect | null>(null);
  useEffect(() => {
    const openFromPath = () => {
      const m = /^\/c\/([^/?#]+)/.exec(window.location.pathname);
      if (m && m[1] && store.state.conversations.some((c) => c.id === m[1])) store.openChat(m[1]);
    };
    if (store.state.ready) openFromPath();
    window.addEventListener('popstate', openFromPath);
    return () => window.removeEventListener('popstate', openFromPath);
  }, [store.state.ready, store.state.conversations]);
  const [loginOpen, setLoginOpen] = useState(false);
  const [viewer, setViewer] = useState<{ src: string; title: string } | null>(null);
  const [shared, setShared] = useState<{ title: string; messages: Message[] } | null>(null);
  const [sharedState, setSharedState] = useState<'idle' | 'loading' | 'error'>('idle');
  const [fileViewer, setFileViewer] = useState<LibraryItem | null>(null);
  /** برنامج OpenUI مفتوح في اللوحة الواسعة */
  const [canvas, setCanvas] = useState<string | null>(null);
  const [config, setConfig] = useState<Config>(loadConfig);
  const streamRef = useRef<ChatStream | null>(null);
  const imageAbortRef = useRef<AbortController | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [stick, setStick] = useState(true);

  const shareLink = useCallback(async (id: string) => {
    const token = await store.createShare(id);
    if (!token) return;
    const ok = await copyText(`${location.origin}/s/${token}`);
    if (ok) setShareToast(true); else setShareFor(id);
  }, [store]);

  useEffect(() => {
    const m = /^\/s\/([^/]+)\/?$/.exec(location.pathname);
    if (!m) return;
    setSharedState('loading');
    let alive = true;
    void fetch(`/api/shares/${encodeURIComponent(m[1])}`)
      .then(async (r) => {
        if (!r.ok) throw new Error('This shared link is unavailable.');
        return r.json() as Promise<{ conversation: { title: string; messages: Message[] } }>;
      })
      .then((d) => { if (alive) { setShared({ title: d.conversation.title, messages: d.conversation.messages }); setSharedState('idle'); } })
      .catch(() => { if (alive) setSharedState('error'); });
    return () => { alive = false; };
  }, []);

  const conv = store.active;

  useEffect(() => {
    const brand = 'ChatGPT';
    let title = brand;
    if (authPage) title = `Log in | ${brand}`;
    else if (settingsSection) title = `Settings | ${brand}`;
    else if (shared) title = `${shared.title} | ${brand}`;
    else if (profileOpen) title = `${account.name} | ${brand}`;
    else if (state.view === 'images') title = `Images | ${brand}`;
    else if (state.view === 'scheduled') title = `Scheduled | ${brand}`;
    else if (state.view === 'library') title = `Library | ${brand}`;
    else if (state.view === 'plugins') title = `Plugins | ${brand}`;
    else if (state.view === 'explore') title = `Explore | ${brand}`;
    else if (state.view === 'codex') title = `Codex | ${brand}`;
    else if (state.view === 'project' && state.viewArg) {
      const project = state.projects.find((p) => p.id === state.viewArg);
      if (project) title = `${project.name} | ${brand}`;
    }
    else if (conv) title = `${conv.title} | ${brand}`;
    document.title = title;
  }, [authPage, settingsSection, shared, profileOpen, state.view, state.viewArg, state.projects, conv, account.name]);
  const isEmpty = !conv || conv.messages.length === 0;
  const draftId = conv?.id ?? null;
  useEffect(() => {
    try { setInput(localStorage.getItem(draftKey(draftId)) || ''); } catch {}
  }, [draftId]);
  const updateInput = (v: string) => {
    setInput(v);
    try { localStorage.setItem(draftKey(draftId), v); } catch {}
  };

  /* لا ننشئ محادثة عند الإقلاع — تُنشأ عند أول رسالة. وإلا امتلأ الشريط بمحادثات فارغة. */

  useEffect(() => {
    if (stick && !isEmpty) bottomRef.current?.scrollIntoView({ block: 'end' });
  }, [conv?.messages, stick, isEmpty]);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setStick(el.scrollHeight - el.scrollTop - el.clientHeight < 80);
  };

  const history = useCallback(
    (messages: Message[]): ChatMessage[] =>
      messages
        .filter((m) => !m.error && (m.role !== 'assistant' || (m.content || '').trim()) && ((m.content || '').trim() || m.files?.length || m.image))
        .map((m) => {
          /* المرفق وحده لا نصّ له؛ يُعرَّف باسمه حتى يعرف النموذج أنه أُرسل. */
          const text = (m.content || '').trim()
            ? m.content
            : m.image
              ? 'Attached image'
              : `Attached file${m.files && m.files.length > 1 ? 's' : ''}: ${(m.files || []).map((f) => f.name).join(', ')}`;
          const withContext = m.role === 'user' && m.context
            ? `${text}\n\nContext:\n${m.context}`
            : text;
          const content = m.role === 'user' && m.image
            ? [{ type: 'text' as const, text: withContext }, { type: 'image_url' as const, image_url: { url: m.image } }]
            : withContext;
          return m.role === 'assistant' && m.reasoning
            ? { role: m.role, content, reasoning_content: m.reasoning }
            : { role: m.role, content };
        }),
    [],
  );

  const run = useCallback(
    async (
      convId: string,
      msgs: Message[],
      target?: { id: string; variants?: MessageVariant[]; append?: { content: string; reasoning?: string } },
    ) => {
      if (!isConfigured(config)) {
        openSettings('developer');
        return;
      }
      const assistantId = target
        ? target.id
        : await store.addMessage(convId, { role: 'assistant', content: '', streaming: true, model: config.model });
      if (target) {
        if (target.append) {
          store.patchMessage(convId, assistantId, (m) => ({
            ...m,
            streaming: true,
            error: undefined,
            stopped: false,
          }));
        } else {
          store.patchMessage(convId, assistantId, (m) => ({
            ...m,
            content: '',
            reasoning: '',
            streaming: true,
            error: undefined,
            stopped: false,
            citations: undefined,
            usage: undefined,
          }));
        }
      }
      const stream = new ChatStream();
      streamRef.current = stream;
      setStreaming(true);

      /*
       * البثّ يُجمَّع قبل الإرسال.
       * إرسال كل حرف يعني مئات الطلبات في الرد الواحد — فالنص يُحدَّث محليًا
       * فورًا، ويُرسل للخادم كل ٤٠٠ مللي ثانية وعند الانتهاء.
       */
      /*
       * التجميع محلي لا من الحالة.
       * قراءة `store.state` داخل هذا الإغلاق تعطي **لقطة قديمة** من لحظة
       * إنشاء الدالة، فلا تُجد الرسالة أبدًا ولا يُحفظ شيء. فنجمع هنا.
       */
      let acc = target?.append?.content ?? '';
      let accReasoning = target?.append?.reasoning ?? '';
      let final: { content: string; citations: ReturnType<typeof citationsFrom>; stopped: boolean } | null = null;
      /*
       * الاستهلاك يُحفظ في متغيّر محليّ لا في الحالة.
       * و`flush` يبني كائنًا من `acc` و`accReasoning`، فكان `usage` يسقط
       * منه ولا يصل الخادم أبدًا — رغم أنّ الردّ يحمله.
       */
      let finalUsage: Message['usage'];
      let finalError: string | undefined;
      let finalVariants: MessageVariant[] | undefined;
      let finalVariantIndex: number | undefined;
      let flushTimer: number | null = null;

      const flush = () => {
        if (flushTimer) {
          window.clearTimeout(flushTimer);
          flushTimer = null;
        }
        void store.flushMessage(convId, assistantId, {
          id: assistantId,
          role: 'assistant',
          createdAt: 0,
          content: final?.content ?? acc,
          reasoning: accReasoning || undefined,
          citations: final?.citations,
          stopped: final?.stopped,
          usage: finalUsage,
          error: finalError,
          variants: finalVariants,
          variantIndex: finalVariantIndex,
        } as Message);
      };

      /*
       * تعليمات المشروع تُضاف كرسالة system مستقلّة، لا تُدمج في نصّ النظام:
       * فيبقى نصّ OpenUI أو نصّ المستخدم كما هو، وتُطبَّق التعليمات في الوضعين.
       */
      const projectId = store.state.conversations.find((c) => c.id === convId)?.projectId;
      const projectInstructions = projectId ? store.state.projects.find((p) => p.id === projectId)?.instructions?.trim() : '';
      const requestHistory: ChatMessage[] = projectInstructions
        ? [{ role: 'system', content: `Project instructions:\n${projectInstructions}` }, ...history(msgs)]
        : history(msgs);

      await new Promise<void>((resolve) => {
        void stream.send(config, requestHistory, {
          onDelta: (d) => {
            acc += d.content || '';
            accReasoning += d.reasoning || '';
            store.patchMessage(convId, assistantId, (m) => ({
              ...m,
              content: m.content + (d.content || ''),
              reasoning: (m.reasoning || '') + (d.reasoning || ''),
            }));
            if (!flushTimer) flushTimer = window.setTimeout(flush, 400);
          },
          onDone: ({ finish, usage }) => {
            finalUsage = usage as Message['usage'];
            finalError = undefined;
            /*
             * الردّ الفارغ له سببان مختلفان، ورسالة واحدة لهما مُضلِّلة:
             *   • التفكير استهلك الحدّ كلّه — فيُقال ذلك ويُقترح العلاج
             *   • لا تفكير ولا نصّ — فالمشكلة في المزوّد
             */
            const spent = exhaustedByThinking(usage as Usage | undefined);
            const content = finish === 'stopped'
              ? acc.trim()
              : acc.trim() ||
                (spent
                  ? 'Thinking used the entire output budget, so no answer was written. ' +
                    'Raise Max output tokens, or set Thinking effort to Low or Off.'
                  : accReasoning
                    ? ''
                    : 'No response.');
            final = { content, citations: citationsFrom(content), stopped: finish === 'stopped' };
            if (target && !target.append && target.variants) {
              finalVariants = [...target.variants, {
                content,
                reasoning: accReasoning || undefined,
                citations: final.citations,
                usage: usage as Message['usage'],
                stopped: final.stopped,
                model: config.model,
                createdAt: Date.now(),
              }];
              finalVariantIndex = finalVariants.length - 1;
            }
            store.patchMessage(convId, assistantId, (m) => ({
              ...m,
              streaming: false,
              stopped: final!.stopped,
              content,
              reasoning: accReasoning || undefined,
              citations: final!.citations,
              /*
               * الاستهلاك يُخزَّن مع الرسالة: فيُعرف كم كلّف كل ردّ،
               * وكم منه جاء من الكاش. والكاش أرخص ٥٠ ضعفًا، فهو ليس تفصيلًا.
               */
              usage: usage as Message['usage'],
              ...(finalVariants ? { variants: finalVariants, variantIndex: finalVariantIndex } : {}),
            }));
            flush();
            resolve();
          },
          onError: (e) => {
            finalError = e.message;
            if (target?.append) {
              final = { content: target.append.content, citations: [], stopped: false };
              store.patchMessage(convId, assistantId, (m) => ({
                ...m,
                content: target.append!.content,
                reasoning: target.append!.reasoning,
                streaming: false,
                error: e.message,
              }));
            } else if (target?.variants) {
              const vars = target.variants;
              const last = vars[vars.length - 1];
              final = last ? { content: last.content, citations: last.citations || [], stopped: !!last.stopped } : final;
              finalUsage = last?.usage;
              finalVariants = vars;
              finalVariantIndex = vars.length - 1;
              store.patchMessage(convId, assistantId, (m) => ({
                ...m,
                content: last?.content || '',
                reasoning: last?.reasoning,
                citations: last?.citations,
                usage: last?.usage,
                stopped: last?.stopped,
                streaming: false,
                error: e.message,
                variants: vars,
                variantIndex: vars.length - 1,
              }));
            } else {
              store.patchMessage(convId, assistantId, (m) => ({ ...m, streaming: false, error: e.message }));
            }
            flush();
            resolve();
          },
        }, convId);
      });

      streamRef.current = null;
      setStreaming(false);
    },
    [config, history, store],
  );

  const send = useCallback(
    async (text?: string, image?: string) => {
      const body = (text ?? input).trim();
      const img = image ?? pendingImage ?? undefined;
      const docs = pendingFiles;
      if (!body && !img && docs.length === 0) return;
      /*
       * الملفّات النصّية تُقرأ فعليًا، لا يُرسل اسمها فقط.
       * الصور لا تُرسل كبايتات بعد؛ يُذكر اسمها كي لا يُدّعى أنها قُرئت.
       */
      let docContext = '';
      for (const f of docs) {
        if (f.kind !== 'file') continue;
        const textLike = !f.mime || f.mime.startsWith('text/');
        const pdfLike = f.mime === 'application/pdf';
        const docxLike = f.mime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        const sheetLike = f.mime === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || f.mime === 'application/vnd.ms-excel';
        const slidesLike = f.mime === 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
        if (!textLike && !pdfLike && !docxLike && !sheetLike && !slidesLike) continue;
        try {
          const r = await fetch(f.url);
          if (!r.ok) continue;
          const t = pdfLike
            ? await (await import('../lib/pdf')).pdfText(await r.arrayBuffer())
            : docxLike
              ? await (await import('../lib/docx')).docxText(await r.arrayBuffer())
              : sheetLike
                ? await (await import('../lib/xlsx')).xlsxText(await r.arrayBuffer())
                : slidesLike
                  ? await (await import('../lib/pptx')).pptxText(await r.arrayBuffer())
                  : (await r.text()).trim();
          if (!t) continue;
          docContext += `\n\n--- ${f.name} ---\n${t.slice(0, 20000)}`;
          if (docContext.length > 40000) break;
        } catch { /* يُتجاهل الملف غير المقروء */ }
      }
      /*
       * ابدأ تحميل حزمة العرض الآن، لا حين تصل الواجهة.
       * النموذج يفكّر ٥ ثوانٍ، والحزمة ١٢ ميجابايت في التطوير — فتحميلها
       * في هذه الثواني يجعلها جاهزة وقت الحاجة بدل أن تنتظر بعد الجواب.
       */
      if (config.genui) preloadGenUI();
      /* غير مسجَّل: لا إرسال — بل دعوة للدخول، كما في التصميم */
      if (!signedIn) {
        setLoginOpen(true);
        return;
      }
      const convId = conv?.id ?? (await store.newChat());
      if (!conv?.id) { try { if (window.location.pathname !== `/c/${convId}`) window.history.pushState({}, '', `/c/${convId}`); } catch {} }
      const base = conv?.id ? conv.messages : [];
      /*
       * انتظر حفظ رسالة المستخدم قبل بدء التوليد. بدون الانتظار كان
       * `addMessage` للمساعد يسبقها أحيانًا في قاعدة البيانات، فيظهر
       * الردّ فوق السؤال بعد إعادة التحميل.
       */
      const userId = await store.addMessage(convId, { role: 'user', content: body, image: img, files: docs.length ? docs : undefined, context: docContext || undefined });
      setPendingImage(null);
      setPendingFiles([]);
      setInput('');
      try { localStorage.removeItem(draftKey(conv?.id)); } catch {}
      setStick(true);
      const userMsg: Message = { id: 'tmp', role: 'user', content: body, image: img, files: docs.length ? docs : undefined, context: docContext || undefined, createdAt: Date.now() };
      if (tool === 'image') {
        setTool(null);
        const assistantId = await store.addMessage(convId, { role: 'assistant', content: '', streaming: true, model: config.model });
        const ac = new AbortController();
        imageAbortRef.current = ac;
        setImageBusy(true);
        try {
          const saved = await store.generateImage(body, ac.signal);
          store.patchMessage(convId, assistantId, (m) => ({ ...m, streaming: false, image: saved.url }));
          void store.flushMessage(convId, assistantId, { id: assistantId, role: 'assistant', content: '', image: saved.url, createdAt: Date.now() });
        } catch (e) {
          const aborted = (e as Error).name === 'AbortError' || ac.signal.aborted;
          if (aborted) {
            await store.removeMessagesFrom(convId, assistantId);
          } else {
            store.patchMessage(convId, assistantId, (m) => ({ ...m, streaming: false, error: (e as Error).message, errorKind: 'image' }));
            void store.flushMessage(convId, assistantId, { id: assistantId, role: 'assistant', content: '', error: (e as Error).message, errorKind: 'image', createdAt: Date.now() });
          }
        } finally {
          if (imageAbortRef.current === ac) imageAbortRef.current = null;
          setImageBusy(false);
        }
        return;
      }
      if (tool === 'search' || tool === 'deep') {
        try {
          const r = await fetch('/api/search?q=' + encodeURIComponent(body));
          const data = (await r.json()) as { results?: Array<{ title: string; url: string; snippet: string }>; error?: string };
          if (!r.ok) throw new Error(data.error || `HTTP ${r.status}`);
          const results = (data.results || []).filter((x) => x.title && x.url);
          if (!results.length) throw new Error('لم تُرجع خدمة البحث نتائج');
          const lines = results.map((x, i) => `${i + 1}. ${x.title}\n${x.url}\n${x.snippet}`).join('\n\n');
          const searchContext = `Web search results for "${body}" from Wikipedia (${new Date().toISOString().slice(0, 10)}):\n\n${lines}\n\nUse these results as the factual basis of the answer and cite the source URLs. If the results do not answer the question, say so instead of inventing facts.${tool === 'deep' ? ' Write a detailed, well-structured research report with sections and a short list of sources.' : ''}`;
          const fullContext = [docContext, searchContext].filter(Boolean).join('\n\n');
          userMsg.context = fullContext;
          await store.setMessageContext(convId, userId, fullContext);
        } catch (e) {
          setTool(null);
          await store.addMessage(convId, { role: 'assistant', content: '', error: `Web search failed: ${(e as Error).message}`, errorKind: 'search', model: config.model });
          return;
        }
      }
      setTool(null);
      void run(convId, [...base, userMsg]);
    },
    [conv, input, pendingImage, pendingFiles, run, signedIn, store, tool, config.model],
  );

  const onAttach = async (files: File[]) => {
    let firstImage: string | undefined;
    const uploaded: LibraryItem[] = [];
    for (const f of files) {
      const kind = f.type.startsWith('image/') ? 'image' : 'file';
      setUploadStatus({ name: f.name, percent: 0 });
      const saved = await store.uploadFile(f, f.name, kind, (fraction) => {
        setUploadStatus({ name: f.name, percent: Math.round(fraction * 100) });
      });
      setUploadStatus(null);
      if (!saved) continue;
      if (kind === 'image') { if (!firstImage) firstImage = saved.url; }
      else uploaded.push(saved);
    }
    if (firstImage) setPendingImage(firstImage);
    if (uploaded.length) setPendingFiles((prev) => [...prev, ...uploaded]);
  };

  /*
   * النصّ الملصوق الطويل يُحفظ ملفًّا في المكتبة.
   *
   * والاسم يشتقّ من أوّل كلماته لا من طابع زمني: فـ«pasted-1730...txt»
   * لا يقول شيئًا، و«Coffee shop names ideas.txt» يُعرف من قائمته.
   */
  const attachText = async (text: string) => {
    const words = text.replace(/\s+/g, ' ').trim().split(' ').slice(0, 6).join(' ');
    const base = (words || 'Pasted text').replace(/[\\/:*?"<>|]/g, '').slice(0, 60).trim();
    const name = `${base || 'Pasted text'}${text.length > 200 ? '' : ' '} — ${text.length.toLocaleString()} chars.txt`;
    const blob = new Blob([text], { type: 'text/plain' });
    await store.uploadFile(blob, name, 'file');
  };

  const pasteImage = async (dataUrl: string) => {
    /* نُحوّل data URL إلى Blob كي يُرفع كملف حقيقي لا نصًّا في قاعدة البيانات */
    const blob = await (await fetch(dataUrl)).blob();
    const saved = await store.uploadFile(blob, `pasted-${Date.now()}.png`, 'image');
    setPendingImage(saved?.url ?? dataUrl);
  };

  useEffect(() => {
    const openVoice = () => setVoiceOpen(true);
    const openProject = (e: Event) => {
      const id = (e as CustomEvent<{ moveChatId?: string }>).detail?.moveChatId ?? null;
      setProjectMoveId(id);
      if (narrow) setCollapsed(true);
      setProjectOpen(true);
    };
    const onDraft = (e: Event) => { const t = String((e as CustomEvent).detail || ''); store.go('chat'); window.setTimeout(() => { setInput(t); try { localStorage.setItem(draftKey(store.active?.id ?? null), t); } catch {} }, 30); };
    window.addEventListener('gpt5:draft', onDraft as EventListener);
    window.addEventListener('gpt5:voice', openVoice);
    try { if (new URLSearchParams(location.search).get('voice') === '1') setVoiceOpen(true); } catch {}
    window.addEventListener('gpt5:newproject', openProject as EventListener);
    return () => { window.removeEventListener('gpt5:voice', openVoice); window.removeEventListener('gpt5:newproject', openProject as EventListener); window.removeEventListener('gpt5:draft', onDraft as EventListener); };
  }, [narrow]);
  useEffect(() => {
    const onPrompt = (e: Event) => {
      const t = String((e as CustomEvent).detail || '').trim();
      if (!t) return;
      store.go('chat');
      window.setTimeout(() => void send(t), 30);
    };
    window.addEventListener('gpt5:prompt', onPrompt as EventListener);
    const onLibrary = () => setLibraryPickerOpen(true);
    const onProject = () => setProjectPickerOpen(true);
    const onArchiveAll = () => { void Promise.all(store.state.conversations.map((c) => store.archiveChat(c.id, true))); };
    const onDeleteAll = () => { void Promise.all(store.state.conversations.map((c) => store.deleteChat(c.id))); };
    window.addEventListener('gpt5:archive-all', onArchiveAll);
    window.addEventListener('gpt5:delete-all', onDeleteAll);
    window.addEventListener('gpt5:library', onLibrary);
    window.addEventListener('gpt5:project', onProject);
    return () => {
      window.removeEventListener('gpt5:prompt', onPrompt as EventListener);
      window.removeEventListener('gpt5:library', onLibrary);
      window.removeEventListener('gpt5:project', onProject);
      window.removeEventListener('gpt5:archive-all', onArchiveAll);
      window.removeEventListener('gpt5:delete-all', onDeleteAll);
    };
  }, [send, store]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        store.newChat();
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setCollapsed((v) => !v);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [store]);

  useEffect(() => {
    store.onError((message) => {
      setErrorToast(message);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      toastTimer.current = window.setTimeout(() => setErrorToast(''), 4500);
    });
    return () => { if (toastTimer.current) window.clearTimeout(toastTimer.current); };
    // يُثبَّت مرة واحدة: onError يكتب في مرجع، ولا يحتاج كائن store الجديد.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setCfg = (c: Config) => {
    setConfig(c);
    saveConfig(c);
  };

  const shareTarget = useMemo(() => state.conversations.find((c) => c.id === shareFor) ?? null, [shareFor, state.conversations]);

  const usageSummary = useMemo(() => {
    let messages = 0, promptTokens = 0, completionTokens = 0, totalTokens = 0;
    const byModel = new Map<string, { count: number; tokens: number }>();
    const tools = { search: 0, deep: 0, image: 0 };
    for (const c of state.conversations) {
      for (const m of c.messages) {
        if (m.role === 'user' && m.context?.includes('Web search results')) {
          if (m.context.includes('well-structured research report')) tools.deep++;
          else tools.search++;
        }
        if (m.role === 'assistant' && m.image) tools.image++;
        if (m.role !== 'assistant' || !m.usage) continue;
        messages++;
        const prompt = m.usage.prompt_tokens || 0;
        const completion = m.usage.completion_tokens || 0;
        const total = (m.usage as { total_tokens?: number }).total_tokens || prompt + completion;
        promptTokens += prompt;
        completionTokens += completion;
        totalTokens += total;
        const model = m.model || config.model || 'unknown';
        const row = byModel.get(model) || { count: 0, tokens: 0 };
        byModel.set(model, { count: row.count + 1, tokens: row.tokens + total });
      }
    }
    return {
      messages,
      promptTokens,
      completionTokens,
      totalTokens,
      byModel: [...byModel.entries()].map(([model, v]) => ({ model, ...v })).sort((a, b) => b.tokens - a.tokens),
      tools,
    };
  }, [state.conversations, config.model]);

  /* أفعال الواجهة المولَّدة — ثابتة ما لم يتغيّر `send`، فلا يُعاد رسم الشجرة */
  const genuiActions = useMemo(
    () => ({ onSend: (t: string) => void send(t), onExpand: (code: string) => setCanvas(code) }),
    [send],
  );

  const composer = (
    <Composer
      value={input}
      onChange={setInput}
      onSend={(t) => void send(t)}
      onStop={() => { imageAbortRef.current?.abort(); streamRef.current?.stop(); }}
      streaming={streaming || imageBusy}
      tool={tool}
      onTool={setTool}
      onSketch={() => setSketchOpen(true)}
      onAttach={(f) => void onAttach(f)}
      onAttachText={(t) => void attachText(t)}
      onPasteImage={pasteImage}
      pendingImage={pendingImage}
      pendingFiles={pendingFiles}
      onClearPending={() => setPendingImage(null)}
      onClearFile={(id) => setPendingFiles((prev) => prev.filter((f) => f.id !== id))}
      thinking={config.reasoningEffort}
      onThinking={(v: Config['reasoningEffort']) => setCfg({ ...config, reasoningEffort: v })}
    />
  );

  if (sharedState !== 'idle' || shared) {
    if (shared) return <SharedPage title={shared.title} messages={shared.messages} onHome={() => { window.location.href = '/'; }} />;
    return (
      <div className="grid h-full place-items-center" style={{ background: C.body, color: C.text }}>
        <div className="text-center">
          <p style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{sharedState === 'error' ? 'This shared link is unavailable.' : 'Loading shared conversation…'}</p>
          {sharedState === 'error' && (
            <button type="button" onClick={() => { window.location.href = '/'; }} className="mt-4 rounded-full px-4" style={{ height: 36, background: 'var(--c-text)', color: 'var(--c-body)', fontSize: 14, fontWeight: 500 }}>Open ChatGPT</button>
          )}
        </div>
      </div>
    );
  }

  if (authPage) {
    if (signedIn) return null;
    return (
      <LoginPage
        onContinue={(email) => {
          store.signIn(email);
          window.location.href = '/';
        }}
        onTryIt={() => { window.location.href = '/'; }}
      />
    );
  }

  /*
   * حماية الصفحات الخاصة: تسجيل الخروج لا يجب أن يترك محتوى المحادثة أو
   * الإعدادات ظاهرًا. الصفحة المشتركة `/s/:token` عامة عن قصد وتُعالج قبلها.
   */
  if (!signedIn && (settingsSection || !!conv)) {
    return (
      <div className="grid h-full place-items-center" style={{ background: C.body, color: C.text }}>
        <div style={{ width: '100%', maxWidth: 420, padding: 24, textAlign: 'center' }}>
          <p style={{ fontSize: 24, lineHeight: '32px', fontWeight: 600 }}>ChatGPT</p>
          <h1 style={{ marginTop: 18, fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>Log in to continue</h1>
          <p style={{ marginTop: 6, fontSize: 14, lineHeight: '20px', color: C.muted }}>This page is private to your account.</p>
          <button type="button" onClick={() => setLoginOpen(true)} className="rounded-full" style={{ marginTop: 20, height: 40, paddingInline: 24, background: 'var(--c-text)', color: 'var(--c-body)', fontSize: 14, fontWeight: 600 }}>Log in</button>
          <button type="button" onClick={() => { window.location.href = '/'; }} className="rounded-full" style={{ marginTop: 10, display: 'block', width: '100%', height: 36, color: C.muted, fontSize: 13 }}>Back to start</button>
        </div>
        {loginOpen && <LoginModal onClose={() => setLoginOpen(false)} onLogin={(email) => { store.signIn(email); setLoginOpen(false); }} />}
      </div>
    );
  }

  if (settingsSection) {
    return (
      <SettingsPage
        section={settingsSection}
        onSection={openSettings}
        onBack={closeSettings}
        config={config}
        onConfig={setCfg}
        theme={theme}
        onTheme={onTheme}
        archived={state.archived}
        usage={usageSummary}
        onRestore={(id) => void store.archiveChat(id, false)}
        onDelete={(id) => void store.deleteChat(id)}
      />
    );
  }

  return (
    /*
     * الجسر إلى عارض OpenUI: زرّ في واجهة مولَّدة يُرسل رسالة،
     * و«Canvas» يفتح البرنامج على عرض أوسع. والسياق بلا وزن —
     * العارض نفسه يُحمَّل عند الطلب.
     */
    <GenUIContext.Provider value={genuiActions}>
    <div className="flex h-full" style={{ background: C.body, color: C.text }}>
      {state.offline ? (
        <div role="alert" className="fixed z-[190] flex items-center gap-3 rounded-xl" style={{ top: 10, left: '50%', transform: 'translateX(-50%)', maxWidth: 'calc(100vw - 24px)', padding: '8px 12px', background: 'var(--c-raised)', border: '1px solid var(--c-danger)', color: 'var(--c-text)', fontSize: 13, boxShadow: '0 8px 24px rgba(0,0,0,0.35)' }}>
          <span className="truncate">Can’t reach the server. {state.offline}</span>
          <button type="button" onClick={() => void store.reload()} className="rounded-full" style={{ flex: 'none', height: 26, paddingInline: 10, background: 'var(--c-text)', color: 'var(--c-body)', fontSize: 12, fontWeight: 600 }}>Retry</button>
        </div>
      ) : null}
      {/*
       * الشريط يظهر في الوضعين. كنت أخفيه لغير المسجَّل اعتمادًا على شاشة
       * Figma، لكن الموقع الحقيقي يُظهره بسبعة عناصر مختلفة:
       * New chat · Images · Plugins · Deep research ·
       * See plans and pricing ↗ · Help ↗ · Settings.
       */}
      <Sidebar
        store={store}
        collapsed={collapsed}
        width={sidebarW}
        onWidth={setSidebarW}
        overlay={narrow}
        onToggleCollapsed={() => setCollapsed((v) => !v)}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenAccount={setAccountAt}
        onUpgrade={() => setUpgradeOpen(true)}
        onLogin={() => setLoginOpen(true)}
        onShare={(id) => shareLink(id)}
        onSettings={() => openSettings('account')}
      />

      {/* حاجب يُغلق الدرج بالنقر — على الضيّق فقط */}
      {narrow && !collapsed && (
        <div className="fixed inset-0 z-[80] bg-black/50" onClick={() => setCollapsed(true)} aria-hidden />
      )}

      <div className="app-header flex min-w-0 flex-1 flex-col">
        {/* الترويسة — 52px، App Header */}
        {/*
         * صفحات `/images` و`/scheduled` **بلا ترويسة 52**: البلوبرنت يقول
         * إن `h1` عند `y=24` — أي لا شيء فوقه. وإبقاء الترويسة يدفعها إلى 78.
         */}
        <header
          className="relative flex shrink-0 items-center justify-between px-2"
          style={{
            height: profileOpen || (['images', 'scheduled', 'library', 'plugins', 'explore'].includes(state.view) && !narrow) ? 0 : L.headerH,
            /* التلميحات تنزل تحت الترويسة؛ فلا تُقصّ وهي ظاهرة. */
            overflow: profileOpen || (['images', 'scheduled', 'library', 'plugins', 'explore'].includes(state.view) && !narrow) ? 'hidden' : 'visible',
          }}
        >
          <div className="flex min-w-0 flex-1 items-center gap-1">
            {/*
              زرّ الطيّ **مرّة واحدة**: في الشريط المطويّ عند (8,8). وكان
              يظهر هنا أيضًا فيصير اثنين. ويبقى هنا للجوال وحده، لأنّ الشريط
              يصير درجًا مخفيًّا.
            */}
            {signedIn && narrow && !isEmpty && conv && (
              <button
                type="button"
                onClick={() => void store.newChat()}
                className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10"
                aria-label="New chat"
              >
                <Icon name="create" size={20} />
              </button>
            )}
            {signedIn && narrow && !profileOpen && (
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10"
                aria-label="Open sidebar"
              >
                <Icon name="sidebar" size={20} />
              </button>
            )}
            {state.temporary || (!isEmpty && conv) ? (
              <div className="flex min-w-0 flex-1 items-center gap-1.5 truncate" style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500, paddingInlineStart: 8 }}>
                {state.temporary ? <LiveIcon name="incognito" size={16} style={{ color: C.muted }} /> : null}
                <span className="truncate">{state.temporary ? 'Temporary chat' : conv?.title}</span>
              </div>
            ) : null}
            {/*
              لا شعار ولا منتقي نموذج في ترويسة المحتوى: الموقع يضع الشعار في
              الشريط الجانبي فقط. ومنتقي النموذج باقٍ في الإعدادات.
            */}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {signedIn ? (
              <>
                <button
                  type="button"
                  onClick={() => setUpgradeOpen(true)}
                  className="flex items-center justify-center gap-1 rounded-lg transition-colors hover:bg-white/10"
                  style={{ height: 34, paddingInline: narrow ? 4 : 12, color: 'var(--c-text)', fontSize: 14, lineHeight: '20px', fontWeight: 400 }}
                >
                  <LiveIcon name="gift" size={20} style={{ color: 'rgb(74, 158, 247)' }} />
                  Free offer
                </button>
                {!isEmpty && conv ? (
                  <>
                    <button
                      type="button"
                      aria-label="Chat actions"
                      onClick={(e) => { const row = narrow ? null : document.querySelector<HTMLElement>(`[data-chat-id="${conv.id}"]`); setHeaderMenuAt(row ? row.getBoundingClientRect() : e.currentTarget.getBoundingClientRect()); }}
                      className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10"
                      style={{ color: C.text }}
                    >
                      <Icon name="overflow" size={20} />
                    </button>
                    <button
                      type="button"
                      aria-label="Share"
                      onClick={() => shareLink(conv.id)}
                      className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10"
                      style={{ color: C.text }}
                    >
                      <Icon name="share" size={20} />
                    </button>
                  </>
                ) : null}
                {isEmpty && <Tip label="Temporary chat" align="end">
                  <button
                    type="button"
                    onClick={() => setTempPromptOpen(true)}
                    aria-label="Temporary chat"
                    className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10"
                    style={{ color: C.muted }}
                  >
                    <LiveIcon name="incognito" size={16} />
                  </button>
                </Tip>}
              </>
            ) : (
              /* الوضع غير المسجَّل: زرّا الدخول في الترويسة — من New Chat - Logged Out */
              <>
                <button
                  type="button"
                  onClick={() => setLoginOpen(true)}
                  className="h-9 rounded-full px-4 text-sm font-semibold"
                  style={{ background: 'var(--c-text)', color: 'var(--c-body)' }}
                >
                  Log in
                </button>
                <button
                  type="button"
                  onClick={() => setLoginOpen(true)}
                  className="h-9 rounded-full px-4 text-sm font-semibold hover:bg-white/10"
                  style={{ border: `1px solid ${C.line}` }}
                >
                  Sign up for free
                </button>
                {/*
                  أيقونة الإعدادات كانت هنا — وليست في الترويسة في الموقع.
                  والإعدادات تبقى في مكانها الطبيعي: قائمة الحساب أسفل الشريط.
                */}
              </>
            )}
          </div>

        </header>
        {headerMenuAt && conv && (
          <ChatMenu
            store={store}
            id={conv.id}
            at={headerMenuAt}
            onClose={() => setHeaderMenuAt(null)}
            onRename={() => {
              setHeaderMenuAt(null);
              const t = window.prompt('Rename chat', conv.title);
              if (t) void store.renameChat(conv.id, t);
            }}
            onShare={() => {
              setHeaderMenuAt(null);
              setShareFor(conv.id);
            }}
          />
        )}

        {/*
         * **المحتوى وحده ينزلق.** بلا هذه الحاوية ينمو المستند فينزلق الشريط
         * الجانبي معه — وهو ثابت في الموقع.
         *
         * و`display: contents` يمنح قارئ الشاشة معلم main بلا صندوق جديد،
         * فلا يتغيّر أي تخطيط.
         */}
        <main style={{ display: 'contents' }}>
        {profileOpen ? (
          <ProfilePage onEdit={() => openSettings('profile')} onOpenSidebar={() => setCollapsed(false)} />
        ) : state.view === 'images' ? (
          <div className="min-h-0 flex-1 overflow-y-auto">
            <Images store={store} onOpenImage={(src, title) => setViewer({ src, title })} />
          </div>
        ) : state.view === 'scheduled' ? (
          <div className="min-h-0 flex-1 overflow-y-auto">
            <Scheduled />
          </div>
         ) : state.view === 'plugins' ? (
          <div className="min-h-0 flex-1 overflow-y-auto">
            <PluginsPage ready={state.ready} />
          </div>
        ) : (['codex', 'explore'] as const).includes(state.view as never) ? (
          <NotBuilt
            title={
              {
                images: '/images — توليد الصور',
                scheduled: '/scheduled — المحادثات المجدولة',
                plugins: '/plugins — دليل الإضافات',
                codex: '/codex',
                explore: '/explore',
              }[state.view as 'images']
            }
            needs={
              {
                images: 'لقطة للصفحة — عندنا `/library` فقط، وهي ليست هي',
                scheduled: 'لقطة للصفحة',
                plugins: 'لقطة — والمسار فيه ١١٦ رابطًا و١٦٦ تابًا',
                codex: 'لقطة للصفحة',
                explore: 'لقطة للصفحة',
              }[state.view as 'images']
            }
            onLibrary={() => store.go('library')}
          />
        ) : state.view === 'library' ? (
          <Library store={store} onOpenImage={(src, title) => setViewer({ src, title })} onOpenFile={(it) => setFileViewer(it)} />
        ) : state.view === 'project' && state.viewArg ? (
          <ProjectPage store={store} projectId={state.viewArg} onOpenChat={(id) => store.openChat(id)} />
        ) : isEmpty ? (
          <>
            <NewChat
              signedIn={signedIn}
              value={input}
              onChange={updateInput}
              onSend={(t) => void send(t)}
              onStop={() => { imageAbortRef.current?.abort(); streamRef.current?.stop(); }}
              streaming={streaming || imageBusy}
              /*
               * النقر على اقتراح **يُعبّئ الحقل ولا يُرسل**: الموقع يكبّر
               * الصندوق في مكانه، ولا يُنزل الشريط بفتح محادثة.
               */
              onSuggestion={(t) => updateInput(t)}
              tool={tool}
              onTool={setTool}
              onSketch={() => setSketchOpen(true)}
              onAttach={(f) => void onAttach(f)}
              onAttachText={(t) => void attachText(t)}
              onPasteImage={pasteImage}
              pendingImage={pendingImage}
              pendingFiles={pendingFiles}
              onClearPending={() => setPendingImage(null)}
              onClearFile={(id) => setPendingFiles((prev) => prev.filter((f) => f.id !== id))}
              thinking={config.reasoningEffort}
              onThinking={(v: Config['reasoningEffort']) => setCfg({ ...config, reasoningEffort: v })}
            />
            {/*
              جملة «ChatGPT can make mistakes…» **ليست في الملفّ** — بحثت في
              ٩١ ميجا فلم أجدها. فحُذفت للمسجَّل، وبقيت جملة الشروط للزائر.
            */}
            {!signedIn && (
              <div className="shrink-0 px-4 pb-3 text-center" style={{ fontSize: 12, color: C.muted, lineHeight: '16px' }}>
                By messaging ChatGPT, you agree to our Terms and have read our Privacy Policy.
              </div>
            )}
          </>
        ) : (
          <>
            <div ref={scrollRef} onScroll={onScroll} className="thread-scroll min-h-0 flex-1 overflow-y-auto" style={{ paddingInline: 30 }}>
              <div className="thread-width mx-auto py-6">
                <h1 className="sr-only">{conv!.title}</h1>
                <div className="flex justify-center" style={{ paddingBottom: 16, fontSize: 12, lineHeight: '16px', color: 'var(--c-muted)' }}>
                  {new Date(conv!.createdAt).toLocaleString(undefined, { hour: 'numeric', minute: '2-digit' }) === 'Invalid Date' ? '' : `${new Date(conv!.createdAt).toDateString() === new Date().toDateString() ? 'Today' : new Date(conv!.createdAt).toLocaleDateString()} ${new Date(conv!.createdAt).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}`}
                </div>
                {conv!.messages.map((m, mi) => (
                  <MessageRow
                    key={m.id}
                    m={m}
                    onCopy={() => {}}
                    onShare={() => shareLink(conv!.id)}
                    onFeedback={(v) => void store.setFeedback(conv!.id, m.id, v)}
                    onVariant={(index) => void store.setVariant(conv!.id, m.id, index)}
                    onContinue={m.stopped && m.content.trim() ? () => {
                      const before = conv!.messages.slice(0, mi);
                      const continuation: Message = {
                        id: 'tmp-cont',
                        role: 'system',
                        content: 'Continue the previous assistant message exactly from where it stopped. Do not repeat completed text and do not add a preamble.',
                        createdAt: Date.now(),
                      };
                      void run(conv!.id, [...before, continuation, m], {
                        id: m.id,
                        append: { content: m.content, reasoning: m.reasoning },
                      });
                    } : undefined}
                    onRetry={() => {
                      const before = conv!.messages.slice(0, mi);
                      if (m.role !== 'assistant' || m.error || !m.content.trim()) {
                        store.removeMessagesFrom(conv!.id, m.id);
                        void run(conv!.id, before);
                        return;
                      }
                      const current: MessageVariant = {
                        content: m.content,
                        reasoning: m.reasoning,
                        citations: m.citations,
                        usage: m.usage,
                        stopped: m.stopped,
                        model: m.model,
                        createdAt: m.createdAt,
                      };
                      const variants = m.variants?.length ? m.variants : [current];
                      void store.saveVariants(conv!.id, m.id, variants, m.variantIndex ?? 0).then(() => {
                        void run(conv!.id, before, { id: m.id, variants });
                      });
                    }}
                    onBranch={() => {
                      const upto = conv!.messages.slice(0, mi + 1);
                      void (async () => {
                        const id = await store.newChat();
                        for (const msg of upto) {
                          await store.addMessage(id, { role: msg.role, content: msg.content });
                        }
                        store.openChat(id);
                      })();
                    }}
                    onOpenImage={(src) => setViewer({ src, title: 'Image' })}
                    editing={editingId === m.id}
                    onEdit={() => setEditingId(m.id)}
                    onEditCancel={() => setEditingId(null)}
                    onEditSave={(text) => {
                      const before = conv!.messages.slice(0, mi).concat({ ...m, content: text });
                      setEditingId(null);
                      void store.editMessageAndTruncate(conv!.id, m.id, text.trim());
                      void run(conv!.id, before);
                    }}
                  />
                ))}
                <div ref={bottomRef} style={{ height: 24 }} />
              </div>
            </div>

            {state.temporary && (
              <div className="px-6">
                <div
                  className="mx-auto flex items-center gap-2 rounded-xl px-3 py-2"
                  style={{ maxWidth: L.threadW, background: 'var(--c-hover)', fontSize: 12, color: C.muted }}
                >
                  <Icon name="temporaryChat" size={16} />
                  <span className="flex-1">This chat won’t appear in your history.</span>
                  <button type="button" onClick={() => store.endTemporary()} className="rounded-md px-2 py-1 hover:bg-white/10">
                    Turn off
                  </button>
                </div>
              </div>
            )}

            {!stick && conv && conv.messages.length > 0 ? (
              <button
                type="button"
                aria-label="Scroll to latest message"
                onClick={() => {
                  const el = scrollRef.current;
                  if (el) el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
                  setStick(true);
                }}
                className="fixed z-30 grid h-9 w-9 place-items-center rounded-full transition-colors hover:brightness-110"
                style={{
                  bottom: 88,
                  left: narrow ? '50%' : 'calc(var(--gpt5-sidebar-w, 240px) + (100vw - var(--gpt5-sidebar-w, 240px)) / 2)',
                  transform: 'translateX(-50%)',
                  background: 'var(--c-raised)',
                  border: '1px solid var(--c-line)',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.35)',
                  color: 'var(--c-text)',
                }}
              >
                <Icon name="chevronDown" size={18} />
              </button>
            ) : null}
            <div className="shrink-0 px-6 pb-6 thread-composer" style={{ paddingTop: 8 }}>
              {composer}
            </div>
          </>
        )}
        </main>
      </div>

      {shareToast && conv ? (
        <div className="fixed z-[190] flex items-start gap-3" style={{ top: 48, left: '50%', transform: 'translateX(-50%)', width: 572, maxWidth: 'calc(100vw - 32px)', background: 'rgb(15,138,60)', borderRadius: 12, padding: '12px 14px', boxShadow: '0 8px 24px rgba(0,0,0,0.35)' }}>
          <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="#fff" strokeWidth={1.8} aria-hidden style={{ flex: 'none', marginTop: 2 }}><circle cx="10" cy="10" r="8" /><path d="M6.5 10l2.4 2.4 4.6-5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div className="min-w-0 flex-1">
            <p style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500, color: '#fff' }}>Public link copied</p>
            <p style={{ fontSize: 12, lineHeight: '16px', color: 'rgba(255,255,255,0.85)' }}>Anyone with the link can view this conversation. <a href="https://help.openai.com/" target="_blank" rel="noopener" style={{ textDecoration: 'underline' }}>Learn more</a></p>
          </div>
          <button type="button" onClick={() => { setShareFor(conv.id); setShareToast(false); }} style={{ height: 28, paddingInline: 12, borderRadius: 9999, background: 'rgba(0,0,0,0.28)', color: '#fff', fontSize: 12, fontWeight: 500, flex: 'none' }}>Manage links</button>
          <button type="button" aria-label="Dismiss" onClick={() => setShareToast(false)} style={{ color: '#fff', flex: 'none', alignSelf: 'center' }}>
            <svg width={18} height={18} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden><path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" /></svg>
          </button>
        </div>
      ) : null}

      {/* النوافذ */}
      {accountAt && (
        <AccountMenu
          anchor={accountAt}
          email={state.email}
          onClose={() => setAccountAt(null)}
          onSettings={() => {
            setAccountAt(null);
            openSettings('account');
          }}
          onLibrary={() => {
            setAccountAt(null);
            store.go('library');
          }}
          onTemporary={() => {
            setAccountAt(null);
            setTempPromptOpen(true);
          }}
          onUpgrade={() => {
            setAccountAt(null);
            setUpgradeOpen(true);
          }}
          onPersonalization={() => {
            setAccountAt(null);
            openSettings('personalization');
          }}
          onProfile={() => {
            setAccountAt(null);
            openProfile();
          }}
          onHelp={() => {
            setAccountAt(null);
            window.open('https://help.openai.com/', '_blank', 'noopener');
          }}
          onLogout={() => {
            setAccountAt(null);
            store.signOut();
            setLoginOpen(true);
          }}
        />
      )}
      {searchOpen && (
        <SearchModal onClose={() => setSearchOpen(false)} conversations={state.conversations} onPick={(id) => store.openChat(id)} />
      )}
      {shareTarget && (
        <ShareModal
          onClose={() => setShareFor(null)}
          title={shareTarget.title}
          body={shareTarget.messages.map((m) => `${m.role === 'user' ? 'You' : 'ChatGPT'}: ${m.content}`).join('\n\n')}
          onCreate={() => store.createShare(shareTarget.id).then((token) => token ? `${location.origin}/s/${token}` : null)}
          onRevoke={(url) => {
            const token = url.split('/s/')[1];
            return token ? store.revokeShare(token) : Promise.resolve(false);
          }}
        />
      )}
      {upgradeOpen && <UpgradePage onClose={() => setUpgradeOpen(false)} />}
      {loginOpen && (
        <LoginModal
          onClose={() => setLoginOpen(false)}
          onLogin={(email) => {
            store.signIn(email);
            setLoginOpen(false);
          }}
        />
      )}
      {sketchOpen && (
        <SketchPad
          onClose={() => setSketchOpen(false)}
          onAttach={(file) => { setSketchOpen(false); void onAttach([file]); }}
        />
      )}
      {libraryPickerOpen && (
        <LibraryPicker
          items={store.state.files}
          onClose={() => setLibraryPickerOpen(false)}
          onPick={(item) => {
            if (item.kind === 'image') setPendingImage(item.url);
            else setPendingFiles((prev) => (prev.some((f) => f.id === item.id) ? prev : [...prev, item]));
            setLibraryPickerOpen(false);
          }}
        />
      )}
      {projectPickerOpen && (
        <ProjectPicker
          projects={store.state.projects}
          moving={Boolean(projectMoveId)}
          onClose={() => { setProjectPickerOpen(false); setProjectMoveId(null); }}
          onNew={() => { setProjectPickerOpen(false); setProjectOpen(true); }}
          onPick={(id) => {
            setProjectPickerOpen(false);
            if (projectMoveId) {
              void store.moveToProject(projectMoveId, id);
              setProjectMoveId(null);
            } else {
              void store.newChat(id).then((cid) => store.openChat(cid));
            }
          }}
        />
      )}
      {viewer && <ImageViewer src={viewer.src} title={viewer.title} onClose={() => setViewer(null)} />}
      {fileViewer && <FileViewer key={fileViewer.id} item={fileViewer} onClose={() => setFileViewer(null)} />}
      {canvas && (
        <Suspense fallback={null}>
          <GenUIPanel code={canvas} onClose={() => setCanvas(null)} />
        </Suspense>
      )}
      {voiceOpen && <VoiceMode
        onClose={() => setVoiceOpen(false)}
        onUpgrade={() => { setVoiceOpen(false); setUpgradeOpen(true); }}
        onSend={(t) => void send(t)}
        onAttach={(files) => void onAttach(files)}
        streaming={streaming}
        lastReply={[...(conv?.messages || [])].reverse().find((m) => m.role === 'assistant' && !m.streaming)?.content || ''}
      />}
      {projectOpen && <NewProjectModal onClose={() => { setProjectOpen(false); setProjectMoveId(null); }} onCreate={(n, meta: ProjectMeta) => { void store.newProject(n).then((id) => { try { const all = JSON.parse(localStorage.getItem('gpt5.projectMeta') || '{}'); all[id] = meta; localStorage.setItem('gpt5.projectMeta', JSON.stringify(all)); } catch {} if (projectMoveId) void store.moveToProject(projectMoveId, id); else store.go('project', id); }); }} />}
      {tempPromptOpen && (
        <TempChatModal
          onClose={() => setTempPromptOpen(false)}
          onContinue={() => { setTempPromptOpen(false); void store.newChat(null, true); }}
        />
      )}
      {errorToast ? (
        <div role="alert" className="fixed left-1/2 z-[260] max-w-[min(520px,90vw)] -translate-x-1/2 rounded-xl px-4 py-3" style={{ bottom: 92, background: 'var(--c-menu-solid)', border: '1px solid color-mix(in srgb, var(--c-danger) 45%, var(--c-line))', color: 'var(--c-text)', fontSize: 14, lineHeight: '20px', boxShadow: '0 12px 32px rgba(0,0,0,0.45)' }}>
          {errorToast}
        </div>
      ) : null}
      {uploadStatus ? (
        <div role="status" className="fixed left-1/2 z-[260] w-[min(360px,86vw)] -translate-x-1/2 rounded-xl px-4 py-3" style={{ bottom: 150, background: 'var(--c-menu-solid)', border: '1px solid var(--c-line)', color: 'var(--c-text)', boxShadow: '0 12px 32px rgba(0,0,0,0.45)' }}>
          <div className="flex items-center gap-3" style={{ fontSize: 13, lineHeight: '18px' }}>
            <span className="min-w-0 flex-1 truncate">Uploading {uploadStatus.name}</span>
            <span style={{ color: 'var(--c-muted)' }}>{uploadStatus.percent > 0 ? `${uploadStatus.percent}%` : '…'}</span>
          </div>
          <div style={{ marginTop: 8, height: 4, borderRadius: 9999, background: 'var(--c-active)', overflow: 'hidden' }}>
            <div
              className={uploadStatus.percent > 0 ? undefined : 'upload-bar-indeterminate'}
              style={{ width: uploadStatus.percent > 0 ? `${uploadStatus.percent}%` : '40%', height: '100%', borderRadius: 9999, background: 'var(--c-link)', transition: 'width 120ms linear' }}
            />
          </div>
        </div>
      ) : null}
    </div>
    </GenUIContext.Provider>
  );
}
