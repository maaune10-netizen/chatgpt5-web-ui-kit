import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Lock } from 'lucide-react';
import { Icon } from './Icon';
import { LiveIcon } from './LiveIcon';
import { Tip, SiteIcon } from './ui';
import { useAccount } from '../lib/accountStore';
import { C, ITEM, MENU_SHADOW } from '../lib/tokens';
import { CHATGPT_WORDMARK } from '../lib/wordmark';
import type { Store, Conversation } from './store';

/**
 * الشريط الجانبي.
 *
 * ثلاثة أشياء تُدار هنا ويجب أن تبقى منفصلة:
 *
 * ١) **العرض** — يُسحب من حافته اليمنى بين حدّين، ويُحفظ في المتصفح.
 * ٢) **الطيّ** — زر في الترويسة يخفيه كاملًا.
 * ٣) **الأقسام** — لكل قسم سهم يطويه، وحالته محفوظة.
 *
 * وكلها مستقلّة: طيّ قسم لا يغيّر العرض، وسحب العرض لا يفتح قسمًا.
 */

const MIN_W = 240;
const MAX_W = 480;
const LS_WIDTH = 'gpt5.sidebar.width';
const LS_CLOSED = 'gpt5.sidebar.closed';

/* ————— صفّ ————— */
function Row({
  icon,
  label,
  trailing,
  active,
  pinned,
  onClick,
  onMenu,
  onTogglePin,
  external,
  muted,
  renaming,
  onRename,
  onRenameCancel,
  compact,
  height,
  live,
  chatId,
  iconColor,
}: {
  icon?: string;
  /** اسم أيقونة منقولة من الموقع */
  live?: string;
  label: string;
  trailing?: string;
  /** سهم «يفتح خارج الموقع» — أيقونة لا حرف، فالحرف يظهر إيموجي ملوّنًا */
  external?: boolean;
  active?: boolean;
  pinned?: boolean;
  onClick?: () => void;
  onMenu?: (at: DOMRect) => void;
  onTogglePin?: () => void;
  muted?: boolean;
  bold?: boolean;
  renaming?: boolean;
  onRename?: (v: string) => void;
  onRenameCancel?: () => void;
  /** الشريط ضيّق: الاختصار يُخفى بدل أن يزاحم الاسم */
  compact?: boolean;
  /** ارتفاع مخصّص — صفّ المحادثة ٣٧ لا ٣٥، مقيسًا من الموقع */
  height?: number;
  chatId?: string;
  iconColor?: string;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState(label);
  const pressTimer = useRef<number | null>(null);
  const suppressClick = useRef(false);

  useEffect(() => {
    if (renaming) {
      setDraft(label);
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      });
    }
  }, [renaming, label]);

  if (renaming) {
    return (
      <div className="px-1">
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => onRename?.(draft.trim() || label)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onRename?.(draft.trim() || label);
            if (e.key === 'Escape') onRenameCancel?.();
          }}
          className="w-full rounded-[10px] px-2.5 outline-none"
          style={{
            height: ITEM.h,
            background: C.input,
            fontSize: ITEM.labelSize,
            border: '1px solid var(--c-line)',
          }}
        />
      </div>
    );
  }

  return (
    <div className="group/row relative" data-chat-id={chatId}>
      <button
        ref={ref}
        type="button"
        onClick={() => { if (suppressClick.current) { suppressClick.current = false; return; } onClick?.(); }}
        onDoubleClick={() => onMenu && ref.current && onMenu(ref.current.getBoundingClientRect())}
        onContextMenu={(e) => { if (!onMenu) return; e.preventDefault(); onMenu(ref.current!.getBoundingClientRect()); }}
        onPointerDown={(e) => {
          if (!onMenu || e.pointerType === 'mouse') return;
          suppressClick.current = false;
          pressTimer.current = window.setTimeout(() => { suppressClick.current = true; onMenu(ref.current!.getBoundingClientRect()); }, 550);
        }}
        onPointerUp={() => { if (pressTimer.current) { clearTimeout(pressTimer.current); pressTimer.current = null; } }}
        onPointerLeave={() => { if (pressTimer.current) { clearTimeout(pressTimer.current); pressTimer.current = null; } }}
        onPointerCancel={() => { if (pressTimer.current) { clearTimeout(pressTimer.current); pressTimer.current = null; } }}
        /*
         * الحشو الأيمن يحجز مكان **زرّين** (تثبيت + المزيد) لا زرّ واحد.
         * كان 32px والزرّان يشغلان 58 — فيركب السهم على آخر الكلام.
         */
        className="flex w-full items-center rounded-[8px] ps-2.5 text-start transition-colors hover:bg-white/[0.07]"
        data-actions={onMenu || onTogglePin ? '2' : '0'}
        style={{
          height: height ?? ITEM.h,
          gap: ITEM.gap,
          /* زرّان (٢٨+٢+٢٨) + هامش ٤ = ٦٢. والحشو ٦٠ كان يترك تراكبًا بكسلين */
          paddingInlineEnd: onMenu && onTogglePin ? 64 : onMenu || onTogglePin ? 34 : 10,
          background: active ? 'var(--c-active)' : undefined,
          color: muted ? C.muted : C.text,
        }}
      >
        {/* صفّ المحادثة في الموقع بلا أيقونة **وبلا حجز مكانها** — فالنصّ يبدأ عند الحشو */}
        {live ? <LiveIcon name={live} size={ITEM.icon} /> : icon ? <Icon name={icon} size={ITEM.icon} style={iconColor ? { color: iconColor } : undefined} /> : null}
        {/*
         * `dir="auto"` يترك المتصفّح يختار الاتجاه من أوّل حرف.
         * بلا هذا كان العنوان العربيّ في حاوية LTR يُقطع من **أوّله** فيظهر
         * «شر الصناعي في جملين» — أي ذيله بلا رأسه.
         */}
        <span
          className="flex-1 truncate"
          dir="auto"
          style={{
            fontSize: ITEM.labelSize,
            lineHeight: `${ITEM.labelLh}px`,
            /* مقيس: حتى الصفّ النشط w400 — وكان 500 فيبدو أثخن */
            fontWeight: 400,
            /* النصّ غير النشط ٨٥٪ — مقيس: oklab(…/0.85). والنشط كامل. */
            opacity: active || muted ? undefined : 0.85,
          }}
        >
          <span className="nav-label">{label}</span>
        </span>
        {external ? (
          <Icon name="linkExternal" size={16} style={{ color: C.dim, flexShrink: 0 }} />
        ) : trailing && !onMenu && !onTogglePin && !compact ? (
          <span style={{ fontSize: 12, color: C.dim, whiteSpace: 'nowrap' }}>{trailing}</span>
        ) : null}
      </button>

      {/* الإجراءات تظهر عند المرور — فلا يزدحم الشريط */}
      <div className="row-actions absolute end-1 top-1/2 hidden -translate-y-1/2 items-center gap-0.5 group-hover/row:flex">
        {onTogglePin && (
          <button
            type="button"
            title={pinned ? 'Unpin' : 'Pin'}
            aria-label={pinned ? `Unpin ${label}` : `Pin ${label}`}
            onClick={(e) => {
              e.stopPropagation();
              onTogglePin();
            }}
            className="grid h-5 w-5 place-items-center rounded-md hover:bg-white/15"
            style={{ color: pinned ? '#fff' : C.muted }}
          >
            <Icon name={pinned ? 'pinFilled' : 'pin'} size={14} />
          </button>
        )}
        {onMenu && (
          <button
            type="button"
            title="Chat actions"
            aria-label="Chat actions"
            onClick={(e) => {
              e.stopPropagation();
              const r = ref.current?.getBoundingClientRect();
              if (r) onMenu(r);
            }}
            className="grid h-5 w-5 place-items-center rounded-md hover:bg-white/15"
          >
            <Icon name="overflow" size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

/* ————— عنوان قسم قابل للطيّ ————— */
function SectionLabel({
  children,
  action,
  open,
  onToggle,
  padTop = 30,
}: {
  children: React.ReactNode;
  padTop?: number;
  /** إجراءات القسم (＋ و⋯) — تظهر عند المرور لا دائمًا، كما في الموقع */
  action?: React.ReactNode;
  open?: boolean;
  onToggle?: () => void;
}) {
  const collapsible = typeof open === 'boolean' && onToggle;
  return (
    <div className="group/sec flex items-center justify-between ps-2.5 pe-1" style={{ paddingTop: padTop }}>
      <button
        type="button"
        onClick={collapsible ? onToggle : undefined}
        disabled={!collapsible}
        className={'side-section flex items-center gap-1 ' + (collapsible ? 'hover:text-white/80' : 'cursor-default')}
        style={{ fontSize: 14, lineHeight: '18px', fontWeight: 500, color: C.muted }}
        aria-expanded={collapsible ? open : undefined}
      >
        {children}
        {/*
          السهم **بعد** الكلمة لا قبلها — مقيس: «Pinned» ينتهي عند 60.06
          والسهم عند 64.06. وكان قبلها فبدت الكلمة مُزاحة.
        */}
        {collapsible && (
          <span
            className="grid place-items-center transition-transform duration-150"
            style={{ transform: open ? 'rotate(0deg)' : 'rotate(-90deg)', width: 12, height: 12, marginInlineStart: 4 }}
          >
            <Icon name="chevronDown" size={12} />
          </span>
        )}
      </button>
      {/*
        كان زرّ `＋` ظاهرًا دائمًا. والموقع يُخفيه حتى تمرّ على القسم، ويعرض
        بجانبه `⋯`. و`focus-within` لأنّ الإخفاء بـ`display:none` يمنع الوصول
        بلوحة المفاتيح — وهو خطأ ارتكبناه في صفوف المحادثة سابقًا.
      */}
      {action && (
        <div className="sec-actions flex items-center gap-0.5 opacity-0 transition-opacity group-hover/sec:opacity-100 group-focus-within/sec:opacity-100">
          {action}
        </div>
      )}
    </div>
  );
}

/* ————— الشريط ————— */

/**
 * `CollapsedRail` — الشريط المطويّ ٥٢ بكسل، مقيسًا من capture (حالة 0، 1912×922):
 *
 *   8,8    36×36  زرّ الطيّ — والشعار 24×24 داخلَه، يتحوّل إليه عند التحويم
 *   60,8   36×35  New chat   (نشط: bg rgba(255,255,255,0.1))
 *   96,8   36×35  Search
 *   132,8  36×35  Pinned
 *   ++36   36×35  Recents · Library
 *
 *  وهو **شريط آخر**، لا الشريط الكبير مقصوصًا: كانت هذه غلطتنا.
 */
function CollapsedRail({ store, onToggle, active, onOpenAccount, onOpenSearch }: { store: Store; onToggle: () => void; active?: string; onOpenAccount: (r: DOMRect) => void; onOpenSearch: () => void }) {
  const items = [
    { key: 'new', icon: 'create', site: 'square-and-pencil-light-20', label: 'New chat', run: () => void store.newChat() },
    { key: 'search', icon: 'search', label: 'Search', run: onOpenSearch },
    { key: 'recents', icon: 'cc-recents', label: 'Recents', run: onToggle },
    { key: 'library', icon: 'book', label: 'Library', run: () => store.go('library') },
  ];
  return (
    <div className="flex h-full flex-col items-center" style={{ width: 52, paddingTop: 8, gap: 0 }}>
      {/*
        الأصل: **شعار OpenAI** في الأعلى، ويتحوّل إلى أيقونة الطيّ عند التحويم.
        ومقيس: الزرّ 36×36 عند (8,8)، والشعار 24×24 داخلَه.
      */}
      <Tip label="Toggle Sidebar" shortcut="Ctrl+Shift+S" side="right">
        <button
          type="button"
          onClick={onToggle}
          aria-label="Show sidebar"
          className="group/logo grid place-items-center rounded-lg transition-colors hover:bg-[var(--c-hover)]"
          style={{ width: 36, height: 36, color: C.text }}
        >
          <span className="block group-hover/logo:hidden">
            <SiteIcon name="openai-logo-regular-lg-light-16" size={24} />
          </span>
          <span className="hidden group-hover/logo:block">
            <SiteIcon name="sidebar-hidden-light-20" size={20} />
          </span>
        </button>
      </Tip>
      {items.map((it) => (
        <Tip key={it.key} label={it.label} side="right">
          <button
            type="button"
            onClick={it.run}
            aria-label={it.label}
            className="grid place-items-center rounded-lg transition-colors hover:bg-[var(--c-hover)]"
            style={{
              width: 36,
              height: 35,
              marginTop: it.key === 'new' ? 16 : 1,
              background: active === it.key ? 'rgba(255,255,255,0.10)' : undefined,
              color: C.text,
            }}
          >
            {/* أيقونة الموقع المضمَّنة: سماكتها من الشريحة، لا من قناع */}
            {it.site ? <SiteIcon name={it.site as any} size={20} /> : <Icon name={it.icon} size={20} />}
          </button>
        </Tip>
      ))}
      <button
        type="button"
        aria-label="Open profile menu"
        onClick={(e) => onOpenAccount(e.currentTarget.getBoundingClientRect())}
        style={{ marginTop: 'auto', marginBottom: 14, width: 36, height: 36, display: 'grid', placeItems: 'center' }}
      >
        <img src="/app-icons/avatar.png" alt="" width={24} height={24} style={{ borderRadius: 9999 }} />
      </button>
    </div>
  );
}

export function Sidebar({
  store,
  onOpenSearch,
  onOpenAccount,
  onUpgrade,
  onLogin,
  onShare,
  onSettings,
  collapsed,
  onToggleCollapsed,
  width,
  onWidth,
  overlay,
}: {
  store: Store;
  onOpenSearch: () => void;
  onOpenAccount: (anchor: DOMRect) => void;
  onUpgrade: () => void;
  onLogin: () => void;
  onShare: (id: string) => void;
  onSettings: () => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
  width: number;
  onWidth: (w: number) => void;
  /** على الشاشات الضيّقة يصير درجًا منسدلًا فوق المحتوى لا عمودًا بجانبه */
  overlay?: boolean;
}) {
  const account = useAccount();
  const { state } = store;
  const drawerW = typeof window === 'undefined' ? 259 : Math.min(259, window.innerWidth);
  /*
   * عرض أقل من ٢٩٠ لا يكفي للاسم والاختصار معًا.
   * وكان الاختصار يبقى فينكمش «New Chat» إلى حرف واحد — وهو أسوأ من إخفائه.
   */
  const compact = width < 290;
  const [menuFor, setMenuFor] = useState<{ id: string; at: DOMRect } | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [archiveOpen, setArchiveOpen] = useState(false);
  /** قائمة القسم (⋯) — للمشاريع وRecents */
  const [sectionMenu, setSectionMenu] = useState<{ kind: 'projects' | 'recents'; at: DOMRect | null } | null>(null);
  const accountRef = useRef<HTMLButtonElement>(null);
  const dragging = useRef(false);

  const [closed, setClosed] = useState<Record<string, boolean>>(() => {
    try {
      return JSON.parse(localStorage.getItem(LS_CLOSED) || '{}') as Record<string, boolean>;
    } catch {
      return {};
    }
  });
  const toggle = (k: string) =>
    setClosed((c) => {
      const next = { ...c, [k]: !c[k] };
      try {
        localStorage.setItem(LS_CLOSED, JSON.stringify(next));
      } catch {
        /* — */
      }
      return next;
    });
  const isOpen = (k: string) => !closed[k];

  /* السحب لتغيير العرض */
  const onPointerDown = useCallback(
    (e: React.PointerEvent) => {
      e.preventDefault();
      dragging.current = true;
      /* السحب تحت الحدّ الأدنى **يطوي** الشريط تلقائيًّا — كما في الأصل */
      document.body.style.cursor = 'col-resize';
      document.body.style.userSelect = 'none';

      /*
       * نتذكّر آخر عرض لا موضع الضغط.
       * الحفظ كان يقرأ `e.clientX` من حدث الضغط — أي الموضع الابتدائي — فيُحفظ
       * العرض القديم ويُفقد ما سحبه المستخدم.
       */
      let latest = Math.min(MAX_W, Math.max(MIN_W, e.clientX));

      const move = (ev: PointerEvent) => {
        if (!dragging.current) return;
        /*
         * السحب إلى ما دون `MIN_W` **يطوي الشريط** تلقائيًّا — لا يتوقّف عند
         * ٢٠٠. وهذا سلوك الأصل: السحب البعيد زرُّ طيّ.
         */
        /*
         * **نقطة واحدة تحت الحدّ الأدنى تكفي** — لا ٢٤ بكسل تسامحًا.
         * في الأصل: ينقص بكسل واحد فيُقفل الشريط فورًا.
         */
        if (ev.clientX < MIN_W) {
          dragging.current = false;
          document.body.style.cursor = '';
          document.body.style.userSelect = '';
          onToggleCollapsed();
          return;
        }
        latest = Math.min(MAX_W, Math.max(MIN_W, ev.clientX));
        onWidth(latest);
      };
      const up = () => {
        dragging.current = false;
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        try {
          localStorage.setItem(LS_WIDTH, String(Math.round(latest)));
        } catch {
          /* — */
        }
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    },
    [onWidth],
  );

  /*
   * المحادثة تظهر في قسم واحد فقط.
   * المثبّتة في «Pinned»، وما له مشروع داخل مشروعه، والباقي في «Chats».
   * وكانت المشاريع تظهر مرّتين لأن الشرط لم يكن يستثني.
   */
  /*
   * `New chat` يُعلَّم نشطًا حين نكون في محادثة فارغة — وهذا ما تفعله ChatGPT:
   * الصفّ يأخذ #efefef (مقيس من اللقطة). وكان لا يُعلَّم أبدًا، فتبدو خلفية
   * الصفحة من خلاله ويُقرأ «أبيض» لا «رمادي خفيف».
   */
  const activeConv = state.conversations.find((c) => c.id === state.activeId);
  const newChatActive =
    state.signedIn && state.view === 'chat' && !state.temporary && (!activeConv || activeConv.messages.length === 0);

  const { pinned, rest } = useMemo(() => {
    const free = state.conversations.filter((c) => !c.projectId && c.messages.length > 0 && c.title !== 'New chat');
    return {
      pinned: free.filter((c) => c.pinned),
      rest: free.filter((c) => !c.pinned).sort((a, b) => b.updatedAt - a.updatedAt),
    };
  }, [state.conversations]);

  /*
   * صفّ المحادثة في الموقع **بلا أيقونة**، ونصّه يبدأ عند x=16 (لا 42)،
   * وارتفاعه ٣٧ لا ٣٥. فمرّرنا `icon` غير معرّف وارتفاعًا مختلفًا.
   */
  const projectMeta = (id: string): { icon?: string; color?: string } => { try { return JSON.parse(localStorage.getItem('gpt5.projectMeta') || '{}')[id] || {}; } catch { return {}; } };
  const chatRow = (c: Conversation, inPinned = false) => (
    <Row
      key={c.id}
      label={c.title}
      active={c.id === state.activeId && state.view === 'chat'}
      pinned={inPinned}
      bold={inPinned}
      onClick={() => store.openChat(c.id)}
      renaming={renaming === c.id}
      onRename={(v) => {
        store.renameChat(c.id, v);
        setRenaming(null);
      }}
      onRenameCancel={() => setRenaming(null)}
      onTogglePin={() => store.togglePin(c.id)}
      onMenu={(at) => setMenuFor({ id: c.id, at })}
      height={ITEM.chatH}
      chatId={c.id}
    />
  );

  return (
    <aside
      className={'flex h-full flex-col ' + (overlay ? 'fixed start-0 z-[90] transition-transform duration-200' : 'relative shrink-0')}
      style={{
        /*
         * مقيس من capture: المطويّ **٥٢ بكسل** لا صفرًا — شريط أيقونات رفيع.
         * وأقلّ من ٦٣٧ يُخفى كليًّا (`overlay`).
         */
        width: overlay ? drawerW : collapsed ? 52 : width,
        background: C.sidebar,
        borderRight: !overlay && !collapsed ? `1px solid ${C.line}` : 'none',
        /*
         * `visible` حين الطيّ: التلميح يخرج يمينًا من الشريط ٥٢، و`hidden`
         * كان يقصّه فلا يظهر إطلاقًا — وهو سبب «مرّرت على البحث فلم يأتِ شيء».
         */
        overflow: collapsed && !overlay ? 'visible' : 'hidden',
        boxShadow: overlay ? '0 12px 40px rgba(0,0,0,0.6)' : undefined,
        transform: overlay ? `translateX(${collapsed ? '-100%' : '0'})` : undefined,
        top: overlay ? 0 : undefined,
        bottom: overlay ? 0 : undefined,
        height: overlay ? '100vh' : undefined,
      }}
      aria-hidden={collapsed}
      data-collapsed={collapsed ? 'true' : 'false'}
    >
      {collapsed && !overlay ? (
        <CollapsedRail store={store} onToggle={onToggleCollapsed} active={newChatActive ? 'new' : undefined} onOpenAccount={onOpenAccount} onOpenSearch={onOpenSearch} />
      ) : (
      <>
      <div className="flex h-full flex-col" style={{ width: overlay ? drawerW : width }}>
        {/* الترويسة */}
        {/*
          الترويسة — مقيسة: كلمة ChatGPT عند (15, 25.5) بخطّ 18/26 w600،
          وزرّان 36×36 عند y=8، وحافّتهما اليمنى 8px من الشريط.
        */}
        <div className="flex items-center justify-between" style={{ paddingInline: 8, paddingTop: 8 }}>
          {/*
            الموقع الحقيقي يستعمل **كلمة** «ChatGPT» هنا لا الأيقونة.
            وقد ظننتها أيقونة حتى رأيت اللقطة.
          */}
          <button
            type="button"
            onClick={() => void store.newChat()}
            title="ChatGPT"
            aria-label="ChatGPT"
            className="flex items-center rounded-lg hover:bg-white/10"
            style={{ height: 36, paddingInline: 8 }}
          >
            {/* الشعار SVG بعرض 77×18 — لا نصًّا. مقيس من الموقع. */}
            <span
              aria-hidden="true"
              className="side-brand"
              style={{ display: 'block', width: 77.13, height: 18, color: C.text }}
              dangerouslySetInnerHTML={{ __html: CHATGPT_WORDMARK }}
            />
          </button>
          <div className="flex items-center gap-2">
            {/* البحث أيقونةً في الترويسة — من اللقطة، لا صفًّا في القائمة */}
            <Tip label="Search" shortcut="Ctrl+K"><button
              type="button"
              onClick={onOpenSearch}
              title="Search chats  (Ctrl+K)"
              aria-label="Search chats"
              className="grid place-items-center rounded-lg hover:bg-white/10"
              style={{ color: C.muted, width: 36, height: 36, marginTop: 0 }}
            >
              <Icon name="search" size={20} />
            </button></Tip>
            <Tip label="Toggle sidebar" shortcut="Ctrl+Shift+S"><button
              type="button"
              onClick={onToggleCollapsed}
              aria-label="Hide sidebar"
              className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10"
            >
              <Icon name="sidebar" size={20} />
            </button></Tip>
          </div>
        </div>

        {/*
         * غير المسجَّل يرى قائمة مختلفة تمامًا — مقروءة من لقطة chatgpt.com:
         * New chat · Images · Plugins · Deep research ·
         * See plans and pricing ↗ · Help ↗ · Settings.
         * ولا بحث ولا مكتبة ولا محادثة مؤقتة، لأنّها كلها تحتاج حسابًا.
         */}
        {/* الفراغ ١px: صفّ ٣٥ + ١ = ٣٦، وهذا تباعد الموقع المقيس */}
        <div className="px-1.5 pt-4">
          {state.signedIn ? (
            <>
              {/*
                الترتيب من لقطة `chatgpt2.com`:
                New chat · Images · Scheduled · Library · Plugins · Codex · Explore

                والمسافات **صراحةً** لا بـ`space-y`: الباعد المقيس هو 36 بين
                الصفوف (ارتفاع 35 + 1)، و39 بعد Images (مجموعة ثانية).
                و`space-y-px` لم تُطبَّق داخل الحاوية المتداخلة، فقياس الصفوف
                جاء 35 لا 36.
              */}
              <Row live="newchat" icon="create" label="New chat" compact={compact} active={newChatActive} onClick={() => void store.newChat()} />
              <div style={{ marginTop: 1 }}>
                <Row live="images" icon="images" label="Images" compact={compact} onClick={() => store.go('images')} />
              </div>
              <div style={{ marginTop: 4 }}>
                <Row live="scheduled" icon="time" label="Scheduled" compact={compact} onClick={() => store.go('scheduled')} />
              </div>
              <div style={{ marginTop: 1 }}>
                <Row live="library" icon="book" label="Library" compact={compact} onClick={() => store.go('library')} />
              </div>
              <div style={{ marginTop: 1 }}>
                <Row live="plugins" icon="connectedApps" label="Plugins" compact={compact} onClick={() => store.go('plugins')} />
              </div>
              <div style={{ marginTop: 1 }}>
                <Row live="codex" icon="codexAgentUpgraded" label="Codex" compact={compact} onClick={() => store.go('codex')} />
              </div>
              <div style={{ marginTop: 1 }}>
                {/* «Explore» يفتح **قائمة** لا صفحة — مقيس: role=menu 172×56 ببند واحد «Maps» */}
                <ExploreMenu compact={compact} store={store} />
              </div>
            </>
          ) : (
            <>
              <Row icon="create" label="New chat" trailing="Ctrl + Shift + O" compact={compact} active={newChatActive} onClick={() => void store.newChat()} />
              <Row icon="image" label="Images" onClick={() => store.go('library')} />
              <Row icon="integration" label="Plugins" onClick={() => store.go('library')} />
              <Row icon="research" label="Deep research" onClick={() => store.go('library')} />
              <Row icon="billing" label="See plans and pricing" external onClick={onUpgrade} />
              {/* الترتيب من اللقطة: Settings ثم Help — وكانا معكوسين */}
              <Row icon="settings" label="Settings" onClick={onSettings} />
              <Row icon="help" label="Help" external onClick={() => store.go('library')} />
            </>
          )}
        </div>

        {/* المثبّتة — قسم مستقل في الأعلى (ولا يظهر شيء منه لغير المسجَّل) */}
        {state.signedIn && pinned.length > 0 && (
          <div className="px-1.5">
            <SectionLabel open={isOpen('pinned')} onToggle={() => toggle('pinned')}>
              Pinned
            </SectionLabel>
            {isOpen('pinned') && pinned.map((c) => chatRow(c, true))}
          </div>
        )}

        {/* المشاريع */}
        <div className="px-1.5" style={{ display: state.signedIn ? undefined : 'none' }}>
          <SectionLabel
            open={isOpen('projects')}
            onToggle={() => toggle('projects')}
            padTop={20}
            action={
              <>
              <button
                type="button"
                title="Project options"
                aria-label="Project options"
                onClick={(e) => setSectionMenu({ kind: 'projects', at: e.currentTarget.getBoundingClientRect() })}
                className="grid h-6 w-6 place-items-center rounded-md hover:bg-white/10"
                style={{ color: C.muted }}
              >
                <LiveIcon name="projects" size={16} />
              </button>
              <button
                type="button"
                title="New project"
                aria-label="New project"
                onClick={() => window.dispatchEvent(new Event('gpt5:newproject'))}
                className="grid h-6 w-6 place-items-center rounded-md hover:bg-white/10"
                style={{ color: C.muted }}
              >
                <LiveIcon name="addproject" size={16} />
              </button>
              </>
            }
          >
            Projects
          </SectionLabel>
          {isOpen('projects') && state.projects.length === 0 && (
            <button type="button" onClick={() => window.dispatchEvent(new Event('gpt5:newproject'))} className="w-full rounded-lg text-start hover:bg-white/[0.07]" style={{ height: 36, paddingInlineStart: 10, fontSize: 14, lineHeight: '20px', color: C.muted }}>No projects</button>
          )}
          {isOpen('projects') &&
            state.projects.map((p) => (
              <div key={p.id}>
                <Row icon={projectMeta(p.id).icon || 'folder'} iconColor={projectMeta(p.id).color} label={p.name} onClick={() => store.go('project', p.id)} />
                {state.conversations
                  .filter((c) => c.projectId === p.id)
                  .map((c) => (
                    <div key={c.id} className="ps-4">
                      {chatRow(c)}
                    </div>
                  ))}
              </div>
            ))}
        </div>

        {/* حين لا حساب لا قسم يتمدّد، فهذا الفراغ يدفع التذييل إلى الأسفل */}
        {!state.signedIn && <div className="min-h-0 flex-1" />}

        {/* المحادثات — تختفي كليًا حين لا حساب، كما في الموقع */}
        <div
          className="min-h-0 flex-1 overflow-y-auto px-2.5 pb-2"
          role="navigation"
          aria-label="Chat history"  /* مقيس: الصفّ 220 = 240 − 20، فالحشو 10 */
          style={{ display: state.signedIn ? undefined : 'none' }}
        >
          <SectionLabel
            open={isOpen('chats')}
            onToggle={() => toggle('chats')}
            padTop={38}
            action={
              <>
              <button
                type="button"
                title="Chat sidebar options"
                aria-label="Chat sidebar options"
                onClick={(e) => setSectionMenu({ kind: 'recents', at: e.currentTarget.getBoundingClientRect() })}
                className="grid h-6 w-6 place-items-center rounded-md hover:bg-white/10"
                style={{ color: C.muted }}
              >
                <LiveIcon name="recents" size={16} />
              </button>
              <button
                type="button"
                title="New chat"
                aria-label="New chat"
                onClick={() => void store.newChat()}
                className="grid h-6 w-6 place-items-center rounded-md hover:bg-white/10"
                style={{ color: C.muted }}
              >
                <LiveIcon name="addproject" size={16} />
              </button>
              </>
            }
          >
            Recents
          </SectionLabel>
          {/* ولا نصّ «لا محادثات» — ChatGPT يُظهر قسمًا فارغًا صامتًا */}
          {isOpen('chats') && rest.map((c) => chatRow(c))}

          {/* الأرشيف */}
          {state.archived.length > 0 && (
            <>
              <SectionLabel open={archiveOpen} onToggle={() => setArchiveOpen((v) => !v)}>
                Archived · {state.archived.length}
              </SectionLabel>
              {archiveOpen &&
                state.archived.map((c) => (
                  <Row
                    key={c.id}
                    label={c.title}
                    muted
                    onClick={() => store.openChat(c.id)}
                    onMenu={() => store.archiveChat(c.id, false)}
                  />
                ))}
            </>
          )}
        </div>

        {/* التذييل — حساب ثم طلب العرض، كما في الموقع الحقيقي */}
        <div style={{ paddingInline: 6, paddingTop: 8, paddingBottom: 22 }}>
          {!state.signedIn ? (
            <div className="flex-1">
              <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Get responses tailored to you</p>
              <p style={{ fontSize: 12, lineHeight: '16px', color: C.muted, marginBottom: 10 }}>
                Log in to get answers based on saved chats, plus create images and upload files.
              </p>
              <button
                type="button"
                onClick={onLogin}
                className="w-full rounded-full py-2 text-sm font-medium transition-colors hover:bg-white/10"
                style={{ border: `1px solid ${C.line}` }}
              >
                Log in
              </button>
            </div>
          ) : (
            <>
              <button
                ref={accountRef}
                type="button"
                onClick={() => {
                  const r = accountRef.current?.getBoundingClientRect();
                  if (r) onOpenAccount(r);
                }}
                aria-label="Open profile menu"
                className="flex w-full min-w-0 items-center gap-2 rounded-xl px-2 text-start hover:bg-white/[0.07]"
                style={{ height: 48 }}
              >
                <img src="/app-icons/avatar.png" alt="" width={24} height={24} style={{ width: 24, height: 24, borderRadius: 9999, objectFit: 'cover', flex: 'none' }} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate" style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>
                    {account.username.replace('@', '')}
                  </span>
                  <span className="block truncate" style={{ fontSize: 12, lineHeight: '16px', fontWeight: 500, color: 'rgb(205,205,205)' }}>
                    Free
                  </span>
                </span>
              </button>
              <button
                type="button"
                onClick={onUpgrade}
                className="mx-auto mt-2 flex items-center justify-center gap-1.5 rounded-full font-medium transition-colors hover:bg-white/10"
                style={{
                  height: 36,
                  width: 'calc(100% - 16px)',
                  background: 'var(--c-raised)',
                  border: '1px solid rgba(255,255,255,0.15)',
                  color: 'var(--c-text)',
                  fontSize: 12,
                  lineHeight: '16px',
                }}
              >
                <LiveIcon name="gift" size={16} style={{ color: 'rgb(74, 158, 247)' }} />
                Claim offer
              </button>
            </>
          )}
        </div>
      </div>

      {/* مقبض السحب — يغيّر العرض لا الطيّ */}
      {!collapsed && !overlay && (
        <div
          onPointerDown={onPointerDown}
          title="Drag to resize"
          role="separator"
          aria-orientation="vertical"
          className="group/resize absolute inset-y-0 right-0 z-30 w-2 cursor-col-resize"
        >
          <span className="absolute inset-y-0 right-1 w-px transition-colors group-hover/resize:bg-white/40" />
        </div>
      )}

      {/*
        قائمة القسم (⋯) — مقروءة من DOM الموقع:
        Organize sidebar · Sort chats by · Show.
      */}
      {sectionMenu?.at && (
        <>
          <div className="fixed inset-0 z-[70]" onClick={() => setSectionMenu(null)} />
          <div
            className="fixed z-[71] w-48 overflow-hidden rounded-xl py-1"
            style={{
              top: sectionMenu.at.bottom + 4,
              left: Math.max(8, sectionMenu.at.right - 192),
              background: C.menu,
              border: `1px solid ${C.line}`,
              boxShadow: MENU_SHADOW,
            }}
            role="menu"
          >
            {[
              ['Organize sidebar', null],
              ['By project', 'organize'],
              ['In one list', 'organize'],
              ['Sort chats by', null],
              ['Last updated', 'sort'],
              ['Manual order', 'sort'],
              ['Show', null],
              ['All', 'show'],
              ['Work', 'show'],
              ['Chat', 'show'],
            ].map(([label, kind]) => (
              <button
                key={label as string}
                type="button"
                role="menuitem"
                onClick={() => {
                  if (kind) setSectionMenu(null);
                }}
                className="flex w-full items-center gap-2 px-3 text-start transition-colors hover:bg-[var(--c-hover)]"
                style={{
                  height: 36,
                  fontSize: 14,
                  color: kind ? C.text : C.muted,
                  fontWeight: kind ? 400 : 500,
                  paddingInlineStart: kind ? 24 : 12,
                }}
              >
                {label as string}
                {label === 'Last updated' || label === 'All' || label === 'By project' ? <Icon name="check" size={14} style={{ marginInlineStart: 'auto', color: C.text }} /> : null}
              </button>
            ))}
          </div>
        </>
      )}

      {menuFor && (
        <ChatMenu
          store={store}
          id={menuFor.id}
          at={menuFor.at}
          onClose={() => setMenuFor(null)}
          onRename={() => setRenaming(menuFor.id)}
          onShare={() => onShare(menuFor.id)}
        />
      )}
          </>
      )}
</aside>
  );
}

/* ————— قائمة المحادثة ————— */
export function ChatMenu({
  store,
  id,
  at,
  onClose,
  onRename,
  onShare,
}: {
  store: Store;
  id: string;
  at: DOMRect;
  onClose: () => void;
  onRename: () => void;
  onShare: () => void;
}) {
  const conv = store.state.conversations.find((c) => c.id === id) ?? store.state.archived.find((c) => c.id === id);
  const [sub, setSub] = useState<'project' | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [locked, setLocked] = useState(() => { try { return !!localStorage.getItem('gpt5.lock.' + id); } catch { return false; } });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (sub !== null) setSub(null); else onClose();
        return;
      }
      if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) {
        const items = Array.from(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
        if (!items.length) return;
        e.preventDefault();
        const cur = items.indexOf(document.activeElement as HTMLElement);
        const next = e.key === 'Home' ? 0
          : e.key === 'End' ? items.length - 1
          : e.key === 'ArrowUp' ? (cur <= 0 ? items.length - 1 : cur - 1)
          : (cur < 0 || cur === items.length - 1 ? 0 : cur + 1);
        items[next].focus();
        return;
      }
      if (sub !== null) {
        if (e.key === 'ArrowLeft') setSub(null);
        return;
      }
      if (e.key.toLowerCase() === 'p') { void store.togglePin(id); onClose(); }
      if (e.key.toLowerCase() === 'r') { onRename(); onClose(); }
      if (e.key.toLowerCase() === 'a') { void store.archiveChat(id, true); onClose(); }
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose, sub, store, id, onRename]);

  if (!conv) return null;

  const item = 'flex w-full items-center gap-2 rounded-[8px] px-2.5 text-start hover:bg-white/10';
  const style = { fontSize: 14, height: 36 } as const;

  /* يبقى داخل الشاشة */
  const top = Math.min(at.bottom + 7, window.innerHeight - 300);
  const left = Math.min(at.right - 14, window.innerWidth - 191);

  return (
    <div
      ref={ref}
      role="menu"
      className="fixed z-[200] w-[167px] overflow-hidden rounded-xl p-0"
      style={{ background: C.menu, boxShadow: '0 12px 32px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(255,255,255,0.10)', top, left }}
    >
      {sub === null ? (
        <>
          <button type="button" role="menuitem" className={item} style={style} onClick={() => { void store.togglePin(id); onClose(); }}>
            <Icon name={conv.pinned ? 'pinFilled' : 'pin'} size={16} />
            <span className="flex-1">{conv.pinned ? 'Unpin' : 'Pin'}</span>
            <span style={{ fontSize: 12, color: C.dim }}>P</span>
          </button>
          <button type="button" role="menuitem" className={item} style={{ ...style, opacity: locked ? 0.4 : 1 }} onClick={() => { if (locked) return; onRename(); onClose(); }}>
            <Icon name="edit" size={16} />
            <span className="flex-1">Rename</span>
            <span style={{ fontSize: 12, color: C.dim }}>R</span>
          </button>
          <button type="button" role="menuitem" className={item} style={style} onClick={() => { onShare(); onClose(); }}>
            <Icon name="share" size={16} />
            <span className="flex-1">Share</span>
          </button>
          <button type="button" role="menuitem" className={item} style={style} onClick={() => {
            const next = !locked;
            setLocked(next);
            try { if (next) localStorage.setItem('gpt5.lock.' + id, '1'); else localStorage.removeItem('gpt5.lock.' + id); } catch {}
          }}>
            <Lock size={16} strokeWidth={1.6} />
            <span className="flex-1" style={{ whiteSpace: 'nowrap' }}>{locked ? 'Unlock' : 'Lock'}</span>
          </button>
          <button type="button" role="menuitem" className={item} style={style} onClick={() => setSub('project')}>
            <Icon name="move" size={16} />
            <span className="flex-1" style={{ whiteSpace: 'nowrap' }}>{conv.projectId ? 'Move to another project' : 'Move to project'}</span>
            <Icon name="chevronRight" size={14} />
          </button>
          <button type="button" role="menuitem" className={item} style={{ ...style, opacity: locked ? 0.4 : 1 }} onClick={() => { if (locked) return; void store.archiveChat(id, true); onClose(); }}>
            <Icon name="archive" size={16} />
            <span className="flex-1">Archive</span>
            <span style={{ fontSize: 12, color: C.dim }}>A</span>
          </button>
          <button
            type="button"
            role="menuitem"
            className={item}
            style={{ ...style, color: 'rgb(242,139,130)', opacity: locked ? 0.4 : 1 }}
            onClick={() => {
              if (locked) return;
              if (!confirm) return setConfirm(true);
              void store.deleteChat(id);
              onClose();
            }}
            onBlur={() => setConfirm(false)}
          >
            <Icon name="delete" size={16} />
            <span className="flex-1">{confirm ? 'Confirm delete' : 'Delete'}</span>
          </button>
        </>
      ) : (
        <>
          {/* القائمة الفرعية: مشروع موجود، أو إنشاء مشروع جديد */}
          <button type="button" role="menuitem" className={item} style={{ ...style, color: C.muted }} onClick={() => setSub(null)}>
            <Icon name="chevronLeft" size={16} /> Move to project
          </button>
          <Divider />
          {conv.projectId && (
            <button
              type="button"
              role="menuitem"
              className={item}
              style={style}
              onClick={() => { void store.moveToProject(id, null); onClose(); }}
            >
              <Icon name="close" size={16} /> Remove from project
            </button>
          )}
          <button
            type="button"
            role="menuitem"
            className={item}
            style={style}
            onClick={() => {
              window.dispatchEvent(new CustomEvent('gpt5:newproject', { detail: { moveChatId: id } }));
              onClose();
            }}
          >
            <Icon name="folderAdd" size={16} /> New project
          </button>
          {store.state.projects.map((p) => (
            <button
              key={p.id}
              type="button"
              role="menuitem"
              className={item}
              style={style}
              onClick={() => { void store.moveToProject(id, p.id); onClose(); }}
            >
              <Icon name="folder" size={16} /> {p.name}
              {conv.projectId === p.id && <Icon name="check" size={14} style={{ marginInlineStart: 'auto' }} />}
            </button>
          ))}
          {store.state.projects.length === 0 && (
            <p className="px-3 py-2" style={{ fontSize: 12, color: C.dim }}>
              No projects yet — create one above.
            </p>
          )}
        </>
      )}
    </div>
  );
}

/* فاصل داخل القائمة — نفس لون فواصل الشريط */
function Divider() {
  return <div className="my-1 h-px" style={{ background: C.line }} />;
}



/*
 * قائمة Explore — **مقيسة من الالتقاط**:
 *   role=menu · 172×56 · بند واحد «Maps»
 * أي سطح بخيار، لا صفحة ولا تلميح.
 */
function ExploreMenu({ compact, store }: { compact?: boolean; store: Store }) {
  const [open, setOpen] = useState(false);
  const anchor = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);

  useEffect(() => {
    if (!open) return;
    const r = anchor.current?.getBoundingClientRect();
    if (r) setPos({ left: Math.round(r.right) + 5, top: Math.round(r.top) - 11 });
    const onDoc = (e: MouseEvent) => {
      if (!anchor.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('mousedown', onDoc);
    return () => window.removeEventListener('mousedown', onDoc);
  }, [open]);

  return (
    <div ref={anchor} className="relative">
      <Row live="explore" icon="explore" label="Explore" compact={compact} onClick={() => setOpen((v) => !v)} />
      {open && pos && (
        <div
          role="menu"
          style={{
            position: 'fixed',
            left: pos.left,
            top: pos.top,
            width: 172,
            height: 56,
            background: C.menu,
            borderRadius: 12,
            boxShadow: MENU_SHADOW,
            padding: 6,
            zIndex: 200,
          }}
        >
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              store.go('explore');
            }}
            className="flex w-full items-center gap-2 rounded-[8px] px-2 text-start hover:bg-white/[0.07]"
            style={{ height: 44, fontSize: 14, color: C.text }}
          >
            <Icon name="globe" size={18} />
            Maps
          </button>
        </div>
      )}
    </div>
  );
}
