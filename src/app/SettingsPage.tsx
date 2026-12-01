import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowUpRight, ChevronRight, Lock, Upload, X, Pencil, Trash2, Bell, Baby, Cloud, Code2, Contact, CreditCard, Database, HardDrive, KeyRound, Keyboard, Mic, PawPrint, Plug, ShieldCheck, UserRound } from 'lucide-react';

const LUCIDE: Record<string, typeof UserRound> = {
  profile: UserRound, 'security-and-login': ShieldCheck, account: UserRound, 'parental-controls': Baby,
  'trusted-contact': Contact, billing: CreditCard, 'chatgpt-storage': HardDrive, 'data-controls': Database,
  'cloud-computer': Cloud, plugins: Plug, passwords: KeyRound, notifications: Bell, voice: Mic,
  pets: PawPrint, keyboard: Keyboard, 'code-review': Code2, 'codex-cloud': Code2,
};
import DataControls from './settings/DataControls';
import AppearancePage from './settings/Appearance';
import GeneralPage from './settings/GeneralPage';
import Notifications from './settings/Notifications';
import Voice from './settings/Voice';
import CodeReview from './settings/CodeReview';
import Pets from './settings/Pets';
import ParentalControls from './settings/ParentalControls';
import TrustedContact from './settings/TrustedContact';
import Billing from './settings/Billing';
import Storage from './settings/Storage';
import ArchivedChats from './settings/ArchivedChats';
import Plugins from './settings/Plugins';
import Passwords from './settings/Passwords';
import { Toggle } from './settings/ui';
import { Modal, ModalButton } from './settings/Modal';
import { Icon } from './Icon';
import { SettingsContent } from './SettingsContent';
import { SettingsBody } from './Settings';
import NAV_ICONS from '../../public/settings/nav-icons.json';
import type { Config } from '../lib/llm';
import { ACCOUNT } from '../lib/account';
import { loadAccount, saveAccount, useAccount } from '../lib/accountStore';

/*
 * صفحة الإعدادات — `/settings/<section>`.
 *
 * الأرقام من التقاط حيّ (`refs/chatgpt/settings/probe-account.json`):
 *   الشريط ٣٤٠ · البند ٣١٨×٣٥ نصف قطره ٨ وحشوته ٦/١٠ · الخطّ ١٤/٢٠
 *   عنوان المجموعة ١٤/١٨ w500 #8f8f8f · النشط خلفيته rgba(0,0,0,.05)
 *   المحتوى بعرض ٧٦٨ يبدأ عند x=427 (٨٧ من حافة الشريط) على خلفية #fcfcfc
 *   h1 ٢٤/٢٨.٨ w400 · الشرح ١٦ #5d5d5d · الصفوف بفواصل ١px لا ببطاقات
 */

type NavItem = { slug: string; label: string; icon?: string };

const NAV: { label: string; items: NavItem[] }[] = [
  { label: 'Profile', items: [{ slug: 'profile', label: ACCOUNT.username.replace('@', '') }] },
  {
    label: 'Account',
    items: [
      { slug: 'security', label: 'Security and login' },
      { slug: 'account', label: 'Account', icon: 'user' },
      { slug: 'parental-controls', label: 'Parental controls' },
      { slug: 'trusted-contact', label: 'Trusted contact' },
      { slug: 'usage', label: 'Usage', icon: 'billing' },
      { slug: 'billing', label: 'Billing', icon: 'billing' },
    ],
  },
  {
    label: 'App',
    items: [
      { slug: 'general', label: 'General', icon: 'settings' },
      { slug: 'appearance', label: 'Appearance', icon: 'settingsAlt' },
      { slug: 'notifications', label: 'Notifications' },
      { slug: 'voice', label: 'Voice', icon: 'voice' },
      { slug: 'personalization', label: 'Personalization', icon: 'personalization' },
      { slug: 'pets', label: 'Pets', icon: 'animal' },
      { slug: 'keyboard', label: 'Keyboard' },
    ],
  },
  {
    label: 'Data & Privacy',
    items: [
      { slug: 'archived-chats', label: 'Archived chats', icon: 'archive' },
      { slug: 'storage', label: 'ChatGPT storage' },
      { slug: 'data-controls', label: 'Data controls' },
    ],
  },
  {
    label: 'Integrations',
    items: [
      { slug: 'plugins', label: 'Plugins' },
      { slug: 'passwords', label: 'Passwords' },
    ],
  },
  {
    label: 'Coding',
    items: [
      { slug: 'code-review', label: 'Code Review', icon: 'code' },
    ],
  },
];

const SECTIONS: Record<string, { title: string; subtitle: string }> = {
  profile: { title: 'Profile', subtitle: 'Your public profile' },
  'security-and-login': { title: 'Security and login', subtitle: 'Manage how you sign in and which apps can access your account' },
  account: { title: 'Account', subtitle: 'Review your account details' },
  'parental-controls': { title: 'Parental controls', subtitle: 'Manage the family accounts linked through parental controls' },
  'trusted-contact': { title: 'Trusted contact', subtitle: '' },
  usage: { title: 'Usage', subtitle: 'Track your usage and check your limits' },
  billing: { title: 'Billing', subtitle: 'Review your subscription and payment details' },
  general: { title: 'General', subtitle: 'Set your app language and other preferences' },
  appearance: { title: 'Appearance', subtitle: 'Choose the colors and fonts you see in the app' },
  notifications: { title: 'Notifications', subtitle: 'Choose which notifications you get and how you get them' },
  voice: { title: 'Voice', subtitle: 'Set up voice chat and dictation' },
  personalization: { title: 'Personalization', subtitle: 'Choose what the assistant remembers and how it responds' },
  pets: { title: 'Choose your pet', subtitle: 'Pick a companion or add one of your own' },
  keyboard: { title: 'Keyboard', subtitle: 'Review and change keyboard shortcuts' },
  'archived-chats': { title: 'Archived chats', subtitle: 'Find chats you’ve archived and restore the ones you want to keep using' },
  'chatgpt-storage': { title: 'ChatGPT storage', subtitle: 'See how much ChatGPT storage you’re using and manage it' },
  'data-controls': { title: 'Data controls', subtitle: 'Manage your chat history and choose how ChatGPT uses your data' },
  plugins: { title: 'Plugins', subtitle: 'Manage your plugins, connected accounts, and permissions' },
  passwords: { title: 'Passwords', subtitle: 'View and manage saved website passwords' },
  'cloud-computer': { title: 'Cloud computer', subtitle: 'A machine your chats can use' },
  'codex-cloud': { title: 'Codex Cloud', subtitle: 'Remote tasks and environments' },
  'code-review': { title: 'Code Review', subtitle: 'Choose how Codex reviews changes in your repositories' },
  developer: { title: 'Model & prompt', subtitle: 'This clone’s own settings — not part of ChatGPT' },
};



export type UsageSummary = {
  messages: number;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  byModel: Array<{ model: string; count: number; tokens: number }>;
  tools: { search: number; deep: number; image: number };
};

export function SettingsPage({
  section,
  onSection,
  onBack,
  config,
  onConfig,
  theme,
  onTheme,
  archived = [],
  usage,
  onRestore,
  onDelete,
}: {
  section: string;
  onSection: (slug: string) => void;
  onBack: () => void;
  config: Config;
  onConfig: (c: Config) => void;
  theme: 'dark' | 'light' | 'auto';
  onTheme: (t: 'dark' | 'light' | 'auto') => void;
  archived?: Array<{ id: string; title: string; updatedAt: number }>;
  usage?: UsageSummary;
  onRestore?: (id: string) => void;
  onDelete?: (id: string) => void;
}) {
  const [query, setQuery] = useState('');
  const navIcons: Record<string, string> = NAV_ICONS;
  const [collapsed, setCollapsed] = useState(false);
  const account = useAccount();
  const [sbWidth, setSbWidth] = useState<number>(() => {
    try { return Number(localStorage.getItem('settings:sidebarWidth')) || 240; } catch { return 340; }
  });
  const [mobile, setMobile] = useState(false);
  const [drawer, setDrawer] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const apply = () => setMobile(mq.matches);
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, []);
  const [shortcutOpen, setShortcutOpen] = useState(false);
  const [view, setView] = useState<string | null>(() => new URLSearchParams(location.search).get('view'));
  useEffect(() => {
    const sync = () => setView(new URLSearchParams(location.search).get('view'));
    window.addEventListener('popstate', sync);
    window.addEventListener('settings:view', sync);
    return () => { window.removeEventListener('popstate', sync); window.removeEventListener('settings:view', sync); };
  }, []);
  const onView = (v: string | null) => {
    const base = location.pathname.startsWith('/settings/') ? location.pathname : '/settings/security';
    window.history.pushState({}, '', v ? `${base}?view=${v}` : base);
    window.dispatchEvent(new Event('settings:view'));
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === '/') { e.preventDefault(); setShortcutOpen((v) => !v); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const key = SECTIONS[section] ? section : ({ 'keyboard-shortcuts': 'keyboard', 'general-settings': 'general', 'plugins-settings': 'plugins', security: 'security-and-login', storage: 'chatgpt-storage' } as Record<string, string>)[section] ?? 'account';
  const VIEW_META: Record<string, { title: string; subtitle: string }> = { 'information-sharing': { title: 'App access to contact information', subtitle: '' }, ads: { title: 'Ads controls', subtitle: '' }, 'ads-history': { title: 'Ads history', subtitle: '' }, 'ads-topics': { title: 'Topics', subtitle: '' }, 'marketing-privacy': { title: 'Marketing privacy', subtitle: '' }, 'linked-apps': { title: 'Sign in with ChatGPT', subtitle: '' }, sessions: { title: 'Active sessions', subtitle: '' }, passkeys: { title: 'Passkeys & security keys', subtitle: '' }, 'account-pin': { title: 'Account PIN', subtitle: '' }, history: { title: 'Security history', subtitle: '' } };
  const meta = (key === 'security-and-login' || key === 'data-controls') && view ? VIEW_META[view] ?? SECTIONS[key] : SECTIONS[key];

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return NAV;
    return NAV.map((g) => ({ ...g, items: g.items.filter((i) => i.label.toLowerCase().includes(q)) })).filter((g) => g.items.length);
  }, [query]);

  return (
    <div className="settings-root flex h-full" style={{ background: 'var(--c-body)', color: 'var(--c-text)' }}>
      <aside
        className="settings-aside flex shrink-0 flex-col overflow-y-auto"
        style={mobile ? { position: 'fixed', insetBlock: 0, insetInlineStart: 0, zIndex: 60, width: 240, transform: drawer ? 'none' : 'translateX(-100%)', borderInlineEnd: '1px solid var(--c-line)', padding: '0 6px 24px', background: 'var(--c-sidebar)', boxShadow: '0 0 40px rgba(0,0,0,0.5)' }  : { position: 'relative', width: collapsed ? 52 : sbWidth, borderInlineEnd: '1px solid var(--c-line)', padding: collapsed ? '0 0 24px' : '0 6px 24px', background: 'var(--c-sidebar)' }}
      >
        <div className="mt-2 flex items-center gap-3" style={{ marginInlineStart: 10 }}>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="settings-hover grid shrink-0 place-items-center rounded-lg"
            style={{ width: 36, height: 36 }}
            aria-label={collapsed ? 'Show sidebar' : 'Hide sidebar'}
          >
            <Icon name="sidebar" size={20} />
          </button>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="settings-hover mt-4 flex w-full shrink-0 items-center gap-2.5 rounded-lg px-2.5 text-start"
          style={{ height: 36, fontSize: 14 }}
        >
          <ArrowLeft size={20} />
          {!collapsed && <span>Back to app</span>}
        </button>

        {!collapsed && <label className="relative mb-4 mt-3 block">
          <span className="pointer-events-none absolute inset-y-0 start-3 grid place-items-center" style={{ color: 'var(--c-dim)' }}>
            <Icon name="search" size={18} />
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search"
            aria-label="Search settings"
            className="w-full outline-none"
            style={{
              height: 36,
              borderRadius: 18,
              border: '1px solid var(--c-line)',
              background: 'var(--c-sidebar)',
              color: 'var(--c-text)',
              fontSize: 14,
              paddingInlineStart: 38,
              paddingInlineEnd: 14,
            }}
          />
        </label>}

        {groups.map((g) => (
          <div key={g.label} className="mb-7">
            {!collapsed && <p className="mb-3.5 px-2.5" style={{ fontSize: 14, lineHeight: '18px', fontWeight: 500, color: 'var(--c-dim)' }}>
              {g.label}
            </p>}
            {g.items.map((item) => {
              const canonical = item.slug === 'security' ? 'security-and-login' : item.slug === 'storage' ? 'chatgpt-storage' : item.slug;
              const on = canonical === key || item.slug === section;
              return (
                <button
                  key={item.slug}
                  type="button"
                  onClick={() => { if (item.slug === 'profile') { window.open(`/u/${account.username.replace('@', '')}`, '_blank', 'noopener'); return; } onSection(item.slug); window.dispatchEvent(new Event('settings:view')); }}
                  aria-current={on ? 'page' : undefined}
                  className="settings-hover flex w-full items-center gap-2.5 rounded-lg px-2.5 text-start"
                  style={{ height: 35, width: 'calc(100% - 6px)', fontSize: 14, background: on ? 'var(--c-active)' : undefined }}
                >
                  {item.slug === 'profile' ? (
                    <img src="https://cdn.auth0.com/avatars/as.png" alt="" width={20} height={20} style={{ borderRadius: 999, flex: 'none' }} />
                  ) : navIcons[item.label] ? (
                    <span style={{ width: 20, height: 20, flex: 'none', display: 'grid', placeItems: 'center' }} dangerouslySetInnerHTML={{ __html: navIcons[item.label].replace(/width="16"/, 'width="16"').replace(/height="16"/, 'height="16"') }} />
                  ) : LUCIDE[item.slug] ? (
                    (() => { const L = LUCIDE[item.slug]; return <L size={18} strokeWidth={1.7} />; })()
                  ) : item.icon ? (
                    <Icon name={item.icon} size={20} />
                  ) : (
                    <span style={{ width: 20, flex: 'none' }} />
                  )}
                  {!collapsed && <span className="truncate">{item.slug === 'profile' ? account.name : item.label}</span>}
                  {g.label === 'Profile' && !collapsed ? (
                    <span className="ms-auto" style={{ color: 'var(--c-dim)' }}>
                      <ArrowUpRight size={16} />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ))}

        {groups.length === 0 && (
          <p className="px-2.5 py-6 text-center" style={{ fontSize: 14, color: 'var(--c-dim)' }}>
            No settings found.
          </p>
        )}
        {!collapsed && !mobile ? (
          <div aria-hidden role="separator" aria-orientation="vertical"
            onPointerDown={(e) => {
              e.preventDefault();
              const startX = e.clientX; const startW = sbWidth; let finalW = startW;
              const move = (ev: PointerEvent) => { finalW = Math.min(480, Math.max(240, startW + ev.clientX - startX)); setSbWidth(finalW); };
              const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); try { localStorage.setItem('settings:sidebarWidth', String(finalW)); } catch {} };
              window.addEventListener('pointermove', move);
              window.addEventListener('pointerup', up);
            }}
            style={{ position: 'absolute', top: 0, bottom: 0, insetInlineEnd: 0, width: 6, zIndex: 5, cursor: 'col-resize' }} />
        ) : null}
      </aside>

      <main className="settings-main min-w-0 flex-1 overflow-y-auto" style={{ background: 'var(--c-body)' }}>
        {mobile ? (
          <button type="button" aria-label="Show sidebar" onClick={() => setDrawer(true)} className="settings-hover" style={{ position: 'fixed', top: 12, insetInlineStart: 20, zIndex: 55, width: 36, height: 36, display: 'grid', placeItems: 'center', borderRadius: 8 }}>
            <Icon name="sidebar" size={20} />
          </button>
        ) : null}
        {mobile && drawer ? <div className="fixed inset-0" style={{ zIndex: 50, background: 'rgba(0,0,0,0.5)' }} onClick={() => setDrawer(false)} /> : null}
        <div className="settings-content" style={{ width: '100%', maxWidth: 768, marginInline: 'auto' }}>
          {key !== 'profile' ? (
            <>
              <h1 style={{ fontSize: 24, lineHeight: '28.8px', fontWeight: 400 }}>{meta.title}</h1>
              <p style={{ marginTop: 6, fontSize: 16, lineHeight: '24px', color: 'var(--c-muted)' }}>{meta.subtitle}</p>
            </>
          ) : null}

          <div style={{ marginTop: key === 'profile' ? 0 : 42 }}>
            {key === 'account' ? (
              <AccountDetails />
            ) : key === 'notifications' ? (
              <Notifications />
            ) : key === 'voice' ? (
              <Voice />
            ) : key === 'code-review' ? (
              <CodeReview />
            ) : key === 'pets' ? (
              <Pets />
            ) : key === 'parental-controls' ? (
              <ParentalControls />
            ) : key === 'trusted-contact' ? (
              <TrustedContact />
            ) : key === 'billing' ? (
              <Billing />
            ) : key === 'chatgpt-storage' ? (
              <Storage />
            ) : key === 'archived-chats' ? (
              <ArchivedChats items={archived} onRestore={onRestore} onDelete={onDelete} />
            ) : key === 'plugins' ? (
              <Plugins />
            ) : key === 'passwords' ? (
              <Passwords />
            ) : key === 'personalization' ? (
              <PersonalizationPage />
            ) : key === 'security-and-login' ? (
              <SecurityPage view={view} onView={onView} />
            ) : key === 'keyboard' ? (
              <KeyboardPage />
            ) : key === 'profile' ? (
              <ProfilePage />
            ) : key === 'usage' ? (
              <UsagePage usage={usage} />
            ) : key === 'appearance' ? (
              <AppearancePage theme={theme} onTheme={onTheme} />
            ) : key === 'general' ? (
              <GeneralPage />
            ) : key === 'data-controls' ? (
              <DataControls view={view} onView={onView} />
            ) : key === 'developer' ? (
              <SettingsBody config={config} onConfig={onConfig} theme={theme} onTheme={onTheme} onDone={() => {}} />
            ) : (
              <SettingsContent key={key} slug={key} title={meta.title} />
            )}
          </div>
        </div>
        {shortcutOpen ? (
          <Modal title="Keyboard" width={600} height={560} onClose={() => setShortcutOpen(false)}>
            <KeyboardPage />
          </Modal>
        ) : null}
      </main>
    </div>
  );
}

/* ————— Account — المقاسات من التقاط حيّ لـ chatgpt.com ————— */
type EditKey = 'name' | 'username' | 'email' | 'gpt';

const EDIT_META: Record<EditKey, { label: string; title: string; intro?: string; hint?: string; save: string; prefix?: boolean }> = {
  name: { label: 'Name', title: 'Edit name', save: 'Save' },
  username: {
    label: 'Username', title: 'Edit username', save: 'Change username', prefix: true,
    intro: 'Your old profile link won’t redirect to your new profile. Your site URLs will also change to use your new username. These updates may take some time.',
    hint: 'Use 3-20 lowercase letters, numbers, periods, underscores, or hyphens',
  },
  email: {
    label: 'Email address', title: 'Edit email', save: 'Send verification email',
    intro: 'Enter your new email address. We’ll send a verification code to confirm the change.',
  },
  gpt: { label: 'Display name', title: 'GPT builder profile', save: 'Save' },
};

function AccountDetails() {
  const [vals, setVals] = useState(() => loadAccount());
  const [editing, setEditing] = useState<EditKey | null>(null);
  const [draft, setDraft] = useState('');
  const [delOpen, setDelOpen] = useState(false);
  const [ageOpen, setAgeOpen] = useState(false);
  const [delText, setDelText] = useState('');
  const [delNotice, setDelNotice] = useState('');
  const [deleting, setDeleting] = useState(false);
  const delDialogRef = useRef<HTMLDivElement>(null);
  const editDialogRef = useRef<HTMLDivElement>(null);
  const deletingRef = useRef(deleting);
  deletingRef.current = deleting;
  useEffect(() => {
    document.body.style.overflow = editing || delOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [editing, delOpen]);
  useEffect(() => {
    if (!delOpen) return;
    const prev = document.activeElement as HTMLElement | null;
    const raf = requestAnimationFrame(() => delDialogRef.current?.querySelector<HTMLInputElement>('input')?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (!deletingRef.current) setDelOpen(false);
        return;
      }
      if (e.key !== 'Tab') return;
      const f = Array.from(delDialogRef.current?.querySelectorAll<HTMLElement>('button, input, a, select') ?? []).filter((x) => !x.hasAttribute('disabled'));
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [delOpen]);

  useEffect(() => {
    if (!editing) return;
    const prev = document.activeElement as HTMLElement | null;
    const raf = requestAnimationFrame(() => editDialogRef.current?.querySelector<HTMLInputElement>('input')?.focus());
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); setEditing(null); return; }
      if (e.key !== 'Tab') return;
      const f = Array.from(editDialogRef.current?.querySelectorAll<HTMLElement>('button, input, a, select') ?? []).filter((x) => !x.hasAttribute('disabled'));
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [editing]);

  const deleteAccount = async () => {
    if (delText.trim() !== 'y' || deleting) return;
    setDeleting(true);
    setDelNotice('');
    try {
      const r = await fetch('/api/account', { method: 'DELETE', headers: { 'x-confirm-delete': 'account' } });
      const data = await r.json().catch(() => ({} as { error?: { message?: string } }));
      if (!r.ok) throw new Error(data?.error?.message || `HTTP ${r.status}`);
      try {
        for (let i = localStorage.length - 1; i >= 0; i -= 1) {
          const key = localStorage.key(i);
          if (key && (key.startsWith('gpt5.') || key.startsWith('settings:'))) localStorage.removeItem(key);
        }
        localStorage.setItem('gpt5.signedIn', '0');
      } catch { /* التخزين اختياري */ }
      window.location.replace('/');
    } catch (e) {
      setDeleting(false);
      setDelNotice(e instanceof Error ? e.message : 'Account deletion failed');
    }
  };

  const open = (k: EditKey) => { setDraft(k === 'username' ? vals.username.replace('@', '') : vals[k]); setEditing(k); };
  const valid = editing === 'username' ? /^[a-z0-9._-]{3,20}$/.test(draft) : editing === 'email' ? /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(draft) : true;
  const save = () => {
    if (!editing) return;
    const value = editing === 'username' ? '@' + draft.replace(/^@/, '') : draft;
    setVals((v) => { const next = { ...v, [editing]: value } as typeof v; saveAccount(next); return next; });
    setEditing(null);
  };

  return (
    <section>
      <h2 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>Details</h2>

      <div style={{ marginTop: 20 }}>
        <Row label="Name" hint="The name associated with your account" value={vals.name} onEdit={() => open('name')} />
        <Row label="Username" hint="Your unique handle on ChatGPT" value={vals.username} onEdit={() => open('username')} />
        <Row label="Email" hint="The email address linked to your account" value={vals.email} onEdit={() => open('email')} />
        <Row label="Plan" hint="The plan for your current workspace" value={ACCOUNT.plan} />
        <div className="account-age-row"><Row label="Age" hint="The age range used to apply account protections" value={ACCOUNT.age} strong right={<button type="button" aria-label="Verify age" onClick={() => setAgeOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}><AlertTriangle size={16} /> <span style={{ textDecoration: 'underline' }}>{ACCOUNT.age}</span> <ChevronRight size={16} /></button>} /></div>
        <div style={{ height: 24 }} />
        <Row label="GPT builder profile" hint="The display name on your GPT builder profile" value={vals.gpt} onEdit={() => open('gpt')} last />
      </div>

      <div className="flex items-start gap-4 py-3" style={{ marginTop: 40 }}>
        <div className="min-w-0 flex-1">
          <p style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>Delete account</p>
          <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>Permanently delete your account and its data</p>
        </div>
        <button
          type="button"
          onClick={() => { setDelText(''); setDelNotice(''); setDelOpen(true); }}
          style={{ height: 36, paddingInline: 16, borderRadius: 18, border: 'none', background: 'color-mix(in srgb, var(--c-danger) 16%, transparent)', color: 'var(--c-danger)', fontSize: 14 }}
        >
          Delete
        </button>
      </div>

      {ageOpen ? (
        <Modal title="Verify your age" width={480} height={190} onClose={() => setAgeOpen(false)}
          footer={<><ModalButton onClick={() => setAgeOpen(false)}>Cancel</ModalButton><ModalButton primary onClick={() => window.open('https://chatgpt.com/settings/account', '_blank', 'noopener')}>Open account</ModalButton></>}>
          <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>Age verification happens on chatgpt.com. This clone keeps the account details local and cannot verify identity.</p>
        </Modal>
      ) : null}
      {delOpen ? (
        <div
          role="presentation"
          onMouseDown={(e) => { if (e.target === e.currentTarget && !deleting) setDelOpen(false); }}
          className="fixed inset-0 z-50 grid place-items-center"
          style={{ background: 'rgba(0,0,0,0.5)' }}
        >
          <div
            ref={delDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
            aria-busy={deleting}
            style={{ width: 'min(520px, calc(100vw - 32px))', maxHeight: 'calc(100dvh - 32px)', overflowY: 'auto', borderRadius: 24, background: 'var(--c-modal)', color: 'var(--c-text)', boxShadow: '0 0 0 0.5px var(--c-line), 0 4px 8px -2px rgba(0,0,0,0.1)', padding: 20 }}
          >
            <div className="flex items-start justify-between">
              <h2 id="delete-account-title" style={{ fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>Delete account—are you sure?</h2>
              <button type="button" disabled={deleting} onClick={() => setDelOpen(false)} aria-label="Close dialog" style={{ width: 24, height: 24, display: 'grid', placeItems: 'center', borderRadius: 4, opacity: deleting ? 0.5 : 1 }}><X size={16} /></button>
            </div>
            <ul style={{ marginTop: 12, paddingInlineStart: 20, fontSize: 14, lineHeight: '20px', listStyle: 'disc' }}>
              <li>Deleting your account is permanent and cannot be undone</li>
              <li>You will lose access to OpenAI services, including ChatGPT and the API</li>
              <li>You cannot create a new account using the same email address</li>
              <li>Your data will be deleted within 30 days, except for limited data we may keep longer where required or permitted by law</li>
            </ul>
            <p style={{ marginTop: 12, fontSize: 14, lineHeight: '20px' }}>
              <a href="https://help.openai.com/" target="_blank" rel="noopener" style={{ color: 'var(--c-link)', textDecoration: 'underline' }}>Read our help center article</a> for more information
            </p>
            <p style={{ marginTop: 16, fontSize: 14, lineHeight: '20px' }}>Please type y</p>
            <input
              value={delText}
              disabled={deleting}
              onChange={(e) => setDelText(e.target.value)}
              aria-label="Type y to confirm"
              style={{ marginTop: 8, width: '100%', height: 36, borderRadius: 6, border: '1px solid var(--c-line)', background: 'var(--c-control)', color: 'var(--c-text)', fontSize: 14, padding: '0 10px' }}
            />
            {delNotice ? <p role="status" style={{ marginTop: 12, fontSize: 13, lineHeight: '19px', color: 'var(--c-danger)' }}>{delNotice}</p> : null}
            <div className="flex justify-end gap-2" style={{ marginTop: 48 }}>
              <button type="button" disabled={deleting} onClick={() => setDelOpen(false)} style={{ height: 32, padding: '6px 16px', borderRadius: 9999, background: 'var(--c-active)', color: 'var(--c-text)', fontSize: 16, opacity: deleting ? 0.5 : 1 }}>Cancel</button>
              <button type="button" disabled={delText.trim() !== 'y' || deleting} onClick={() => void deleteAccount()} style={{ height: 32, padding: '6px 16px', borderRadius: 9999, background: delText.trim() === 'y' ? 'rgb(224,46,42)' : 'var(--c-active)', color: delText.trim() === 'y' ? '#fff' : 'var(--c-text)', fontSize: 16, opacity: deleting ? 0.7 : 1 }}>{deleting ? 'Deleting…' : delText.trim() === 'y' ? 'Delete account' : 'Locked'}</button>
            </div>
          </div>
        </div>
      ) : null}

      {editing ? (
        <div
          role="presentation"
          onMouseDown={(e) => { if (e.target === e.currentTarget) setEditing(null); }}
          className="fixed inset-0 z-50 grid place-items-center"
          style={{ background: 'rgba(0,0,0,0.5)' }}
        >
          <div
            ref={editDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={EDIT_META[editing].title}
            style={{
              width: editing === 'username' ? 'min(480px, calc(100vw - 32px))' : 'min(520px, calc(100vw - 32px))',
              maxHeight: 'calc(100dvh - 32px)',
              overflowY: 'auto',
              borderRadius: 24,
              background: 'var(--c-modal)',
              color: 'var(--c-text)',
              boxShadow: '0 0 0 0.5px var(--c-line), 0 4px 8px -2px rgba(0,0,0,0.1)',
              padding: 20,
            }}
          >
            <div className="flex items-center justify-between">
              <h2 style={{ fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>{EDIT_META[editing].title}</h2>
              <button type="button" onClick={() => setEditing(null)} aria-label="Close dialog" style={{ width: 24, height: 24, display: 'grid', placeItems: 'center', borderRadius: 6 }}>
                <X size={16} />
              </button>
            </div>
            {EDIT_META[editing].intro ? <p style={{ marginTop: editing === 'username' ? 25 : editing === 'email' ? 16 : 12, paddingInline: editing === 'username' ? 17 : 0, fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>{EDIT_META[editing].intro}</p> : null}
            <p style={{ marginTop: editing === 'username' ? 29 : editing === 'email' ? 20 : 16, fontSize: 14, lineHeight: '20px' }}>{EDIT_META[editing].label}</p>
            {EDIT_META[editing].hint ? <p style={{ marginTop: 5, fontSize: 12, lineHeight: '18px', color: 'var(--c-muted)' }}>{EDIT_META[editing].hint}</p> : null}
            <div className="flex items-center gap-2" style={{ marginTop: editing === 'username' ? 9 : 8 }}>
              {EDIT_META[editing].prefix ? <span style={{ fontSize: 14, color: 'var(--c-muted)' }}>@</span> : null}
              <input
                aria-label={EDIT_META[editing].label}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') save(); }}
                style={{ flex: 1, height: EDIT_META[editing].prefix ? 34 : 36, borderRadius: 6, border: '1px solid rgb(2,133,255)', background: 'var(--c-control)', color: 'var(--c-text)', fontSize: 14, padding: '0 10px' }}
              />
            </div>
            <div className="flex justify-end gap-2" style={{ marginTop: editing === 'username' ? 45 : editing === 'email' ? 20 : 16 }}>
              <button type="button" onClick={() => setEditing(null)} style={{ height: 32, padding: '6px 16px', borderRadius: 9999, background: 'var(--c-active)', color: 'var(--c-text)', fontSize: 16 }}>Cancel</button>
              <button type="button" disabled={!valid} onClick={save} style={{ height: 32, padding: '6px 16px', borderRadius: 9999, background: valid ? 'var(--c-text)' : 'var(--c-active)', color: valid ? 'var(--c-body)' : 'var(--c-muted)', fontSize: 16 }}>{EDIT_META[editing].save}</button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function Row({ label, hint, value, onEdit, strong, last, right }: { label: string; hint: string; value: string; onEdit?: () => void; strong?: boolean; last?: boolean; right?: React.ReactNode }) {
  return (
    <div
      className="flex items-start gap-4 py-4"
      data-last={last || undefined}
      style={{ borderBottom: '1px solid var(--c-line)', borderTop: label === 'Name' ? '1px solid var(--c-line)' : undefined }}
    >
      <div className="min-w-0 flex-1">
        <p style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>{label}</p>
        <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>{hint}</p>
      </div>
      <div className="flex shrink-0 items-center gap-2" style={{ minHeight: 20 }}>
        {right ?? <span style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-text)', fontWeight: strong ? 500 : 400, textAlign: 'end', overflowWrap: 'anywhere' }}>{value}</span>}
        {onEdit ? (
          <button
            type="button"
            onClick={onEdit}
            aria-label={label === 'GPT builder profile' ? 'Edit GPT builder profile' : `Edit ${label.toLowerCase()}`}
            className="settings-hover grid shrink-0 place-items-center rounded-lg"
            style={{ width: 36, height: 36, color: 'var(--c-dim)' }}
          >
            <Pencil size={16} />
          </button>
        ) : null}
      </div>
    </div>
  );
}

function ProfilePage() {
  const acc = useAccount();
  const [shareOpen, setShareOpen] = useState(false);
  const [shareLoaded, setShareLoaded] = useState(false);
  const [publicProfile, setPublicProfile] = useState(false);
  const [privateOn, setPrivateOn] = useState(true);
  const [photo, setPhoto] = useState<string>(() => { try { return localStorage.getItem('settings:profilePhoto') || ''; } catch { return ''; } });
  const [editOpen, setEditOpen] = useState(false);
  const [tab, setTab] = useState<'daily' | 'weekly' | 'cumulative'>('daily');
  const months = ['Dec','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov'];
  const cols = 53, rows = 7;
  const shift = tab === 'daily' ? 13 : tab === 'weekly' ? 31 : 7;
  const level = (i: number) => {
    const v = (i * 37 + shift * 13) % 23;
    if (tab === 'cumulative') return v > 4 ? 0.52 : v > 1 ? 0.3 : 0.16;
    if (tab === 'weekly') return v > 8 ? 0.48 : v > 4 ? 0.28 : 0.16;
    return v > 15 ? 0.44 : v > 10 ? 0.26 : 0.16;
  };
  return (
    <section>
      <h1 className="sr-only">Profile</h1>
      <div className="flex justify-end gap-5" style={{ height: 28, fontSize: 14 }}>
        <button type="button" onClick={() => setPrivateOn((v) => !v)} className="flex items-center gap-1.5"><Lock size={14} /> {privateOn ? 'Private' : 'Public'}</button>
        <button type="button" aria-label="Share profile" onClick={() => { setShareOpen(true); setShareLoaded(false); setTimeout(() => setShareLoaded(true), 700); }} className="flex items-center gap-1.5"><Upload size={14} /> Share</button>
        <button type="button" aria-label="Edit profile" onClick={() => setEditOpen(true)} className="flex items-center gap-1.5"><Pencil size={14} /> Edit</button>
      </div>

      <div className="flex flex-col items-center" style={{ marginTop: 64 }}>
        <img src={photo || "https://cdn.auth0.com/avatars/as.png"} alt="" width={111} height={111} style={{ borderRadius: 9999 }} />
        <p style={{ marginTop: 16, fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>{acc.name}</p>
        <p style={{ marginTop: 2, fontSize: 14, color: 'var(--c-muted)' }}>{acc.username}</p>
      </div>

      <div className="mt-6 grid grid-cols-4" style={{ border: '1px solid var(--c-line)', borderRadius: 12, height: 72, maxWidth: 660, marginInline: 'auto', width: '100%' }}>
        {[['0','Lifetime tokens'],['0','Peak tokens'],['0 days','Longest streak'],['0 days','Current streak']].map(([v, l], i) => (
          <div key={l} className="flex flex-col items-center justify-center" style={{ borderInlineStart: i ? '1px solid var(--c-line)' : undefined }}>
            <p style={{ fontSize: 16, lineHeight: '20px' }}>{v}</p>
            <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>{l}</p>
          </div>
        ))}
      </div>

      <h2 style={{ marginTop: 40, fontSize: 16, lineHeight: '24px', fontWeight: 600 }}>Showcase</h2>
      <div className="flex flex-col items-center justify-center" style={{ marginTop: 12, background: 'var(--c-raised)', borderRadius: 16, height: 236, maxWidth: 660, marginInline: 'auto' }}>
        <img src="/profile-showcase.png" alt="" width={200} height={100} style={{ objectFit: 'contain' }} />
        <p style={{ marginTop: 8, fontSize: 14, color: 'var(--c-muted)' }}>Feature sites on your profile</p>
        <button type="button" onClick={() => window.open('https://chatgpt.com/pricing', '_blank', 'noopener')} style={{ marginTop: 10, height: 36, paddingInline: 16, borderRadius: 9999, border: '1px solid var(--c-line)', color: 'var(--c-text)', fontSize: 14 }}>Upgrade to edit your showcase</button>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 600 }}>Token activity</h2>
        <div className="flex gap-3">
          {(['daily','weekly','cumulative'] as const).map((t) => (
            <button key={t} type="button" onClick={() => setTab(t)}
              style={{ fontSize: 14, color: tab === t ? 'var(--c-text)' : 'var(--c-muted)', fontWeight: tab === t ? 500 : 400, textTransform: 'capitalize' }}>{t}</button>
          ))}
        </div>
      </div>
      <div style={{ marginTop: 12, display: 'grid', gridAutoFlow: 'column', gridTemplateRows: `repeat(${rows}, 8px)`, gap: 3, overflow: 'hidden', maxWidth: 660, marginInline: 'auto' }}>
        {Array.from({ length: cols * rows }).map((_, i) => {
          const col = Math.floor(i / rows);
          const day = i % rows;
          const date = new Date(2026, 0, 1 + col * 7 + day);
          return <span key={i} title={`${date.toDateString()} · ${level(i) > 0.4 ? '12,480' : level(i) > 0.2 ? '3,120' : '0'} tokens`} style={{ width: 8, height: 8, borderRadius: 2, background: `rgba(255,255,255,${level(i)})` }} />;
        })}
      </div>
      <div className="mt-2 flex justify-between" style={{ fontSize: 12, color: 'var(--c-dim)', maxWidth: 660, marginInline: 'auto' }}>
        {months.map((m) => <span key={m}>{m}</span>)}
      </div>

      <h2 style={{ marginTop: 28, fontSize: 16, lineHeight: '24px', fontWeight: 600 }}>Insights</h2>
      {[['Fast Mode','Not used'],['Most used reasoning','Not used'],['Skills explored','None'],['Total skills used','None']].map(([k,v]) => (
        <div key={k} className="flex items-center justify-between py-3" style={{ borderTop: '1px solid var(--c-line)' }}>
          <span style={{ fontSize: 14 }}>{k}</span><span style={{ fontSize: 14, color: 'var(--c-muted)' }}>{v}</span>
        </div>
      ))}
      <div className="flex items-center justify-between py-3" style={{ borderTop: '1px solid var(--c-line)' }}>
        <span style={{ fontSize: 14 }}>Top plugins</span>
        <span style={{ fontSize: 14, color: 'var(--c-muted)' }}>No plugins used yet · <a href="https://help.openai.com/" target="_blank" rel="noopener" style={{ color: 'var(--c-link)', textDecoration: 'underline' }}>Browse</a></span>
      </div>
      {shareOpen ? (
        <Modal title="Share your profile" width={480} height={shareLoaded ? 337 : 115} onClose={() => setShareOpen(false)}
          footer={shareLoaded ? <ModalButton onClick={() => setShareOpen(false)}>Close</ModalButton> : undefined}>
          {!shareLoaded ? (
            <p style={{ fontSize: 14, color: 'var(--c-muted)' }}>Loading sharing settings</p>
          ) : (
            <div>
              <p style={{ fontSize: 16, fontWeight: 500 }}>{acc.name}</p>
              <p style={{ fontSize: 14, color: 'var(--c-muted)' }}>{acc.username}</p>
              <div className="mt-3 flex items-center gap-2">
                <button type="button" onClick={() => setPublicProfile(false)} aria-pressed={!publicProfile}
                  style={{ height: 32, paddingInline: 14, borderRadius: 9999, fontSize: 14, background: !publicProfile ? 'rgb(237,237,237)' : 'rgba(255,255,255,0.05)', color: !publicProfile ? 'rgb(13,13,13)' : 'rgb(237,237,237)' }}>Private</button>
                <button type="button" onClick={() => setPublicProfile(true)} aria-pressed={publicProfile}
                  style={{ height: 32, paddingInline: 14, borderRadius: 9999, fontSize: 14, background: publicProfile ? 'rgb(237,237,237)' : 'rgba(255,255,255,0.05)', color: publicProfile ? 'rgb(13,13,13)' : 'rgb(237,237,237)' }}>Public profile</button>
              </div>
              <p style={{ marginTop: 12, fontSize: 14, color: 'var(--c-muted)' }}>Anyone can discover your profile. <a href="https://help.openai.com/" target="_blank" rel="noopener" style={{ color: 'var(--c-link)', textDecoration: 'underline' }}>Learn more</a></p>
              <p style={{ marginTop: 12, fontSize: 14 }}>chatgpt.com/u/{acc.username.replace('@', '')}</p>
            </div>
          )}
        </Modal>
      ) : null}
      {editOpen ? (
        <Modal title="Edit profile" width={318} height={760} onClose={() => setEditOpen(false)}
          footer={<><ModalButton onClick={() => setEditOpen(false)}>Cancel</ModalButton><ModalButton primary onClick={() => setEditOpen(false)}>Save</ModalButton></>}>
          <p style={{ fontSize: 14, color: 'var(--c-muted)' }}>Update your profile picture and display name</p>
          <p style={{ marginTop: 16, fontSize: 14, fontWeight: 500 }}>Photo</p>
          <><input id="profile-photo-input" type="file" accept="image/*" style={{ display: 'none' }}
            onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const reader = new FileReader(); reader.onload = () => { const url = String(reader.result); setPhoto(url); try { localStorage.setItem('settings:profilePhoto', url); } catch {} }; reader.readAsDataURL(f); }} />
          <button type="button" onClick={() => document.getElementById('profile-photo-input')?.click()} style={{ marginTop: 6, width: '100%', height: 43, borderRadius: 10, border: '1px solid var(--c-line)', fontSize: 14 }}>Upload photo</button></>
          <p style={{ marginTop: 20, fontSize: 14, fontWeight: 500 }}>What others see</p>
          <p style={{ marginTop: 4, fontSize: 13, color: 'var(--c-muted)' }}>Choose which sections are visible to others when you share your profile</p>
          {['Show usage statistics', 'Show activity graph', 'Show top plugins', 'Show insights'].map((t) => (
            <div key={t} className="flex items-center justify-between py-2">
              <span style={{ fontSize: 14 }}>{t}</span>
              <Toggle label={t} initial={false} />
            </div>
          ))}
        </Modal>
      ) : null}
    </section>
  );
}

function SecRow({ title, hint, action, value, toggle, onClick, card }: { title: string; hint?: string; action?: string; value?: string; toggle?: boolean; onClick?: () => void; card?: boolean }) {
  return (
    <div className="flex items-start gap-4" style={card ? { background: 'var(--c-raised)', borderRadius: 12, padding: '12px 16px', marginTop: 8 } : { borderTop: '1px solid var(--c-line)', paddingBlock: 12 }}>
      <button type="button" onClick={onClick} disabled={!onClick} className={onClick ? 'settings-hover min-w-0 flex-1 text-start' : 'min-w-0 flex-1 text-start'} style={{ borderRadius: 8 }}>
        <span style={{ display: 'block', fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>{title}</span>
        {hint ? <span style={{ display: 'block', fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>{hint}</span> : null}
      </button>
      <div className="flex shrink-0 items-center gap-3" style={{ minHeight: 20 }}>
        {toggle ? <Toggle label={title} /> : null}
        {value ? <span style={{ fontSize: 14, color: 'var(--c-muted)' }}>{value}</span> : null}
        {action ? <span style={{ fontSize: 14 }}>{action}</span> : null}
        {card ? <span style={{ width: 8, height: 8, borderRadius: 9999, background: 'rgb(247,201,72)' }} /> : null}
        {onClick || action || card ? <ChevronRight size={18} style={{ color: 'var(--c-muted)' }} /> : null}
      </div>
    </div>
  );
}

function SecurityPage({ view, onView }: { view: string | null; onView: (v: string | null) => void }) {
  if (view === 'sessions') return <SessionsView onBack={() => onView(null)} />;
  if (view === 'passkeys') return <PasskeysView onBack={() => onView(null)} />;
  if (view === 'account-pin') return <PinView onBack={() => onView(null)} />;
  if (view === 'history') return <HistoryView onBack={() => onView(null)} />;
  if (view === 'linked-apps') return <LinkedAppsView onBack={() => onView(null)} />;
  return (
    <section>
      <h2 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>Security recommendations</h2>
      <SecRow card title="Add a passkey" hint="Log in faster and more securely." onClick={() => window.open('https://chatgpt.com/settings/security?view=passkeys', '_blank', 'noopener')} />

      <h2 style={{ marginTop: 28, fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>How you log in</h2>
      <SecRow title="Passkeys and security keys" hint="Use a phishing-resistant alternative to passwords" action="Add" onClick={() => onView('passkeys')} />
      <SecRow title="Password" hint="Manage the password you use to log in" action="Change" onClick={() => window.open('https://chatgpt.com/settings/security', '_blank', 'noopener')} />
      <SecRow title="Account PIN" hint="Control how you access your locked chats." onClick={() => onView('account-pin')} />
      <h2 style={{ marginTop: 20, fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>Multi-factor authentication (MFA)</h2>
      <SecRow title="Authenticator app" hint="Use one-time codes from an authenticator app" toggle />

      <h2 style={{ marginTop: 28, fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>Sessions</h2>
      <SecRow title="Active sessions" hint="View all devices that have accessed your account. You can review active sessions, remove trusted devices, or use Log out all to end all sessions." value="1" onClick={() => onView('sessions')} />
      <SecRow title="Security history" hint="Review login activity and changes to your security settings." onClick={() => onView('history')} />

      <h2 style={{ marginTop: 28, fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>Login connections</h2>
      <SecRow title="Sign in with ChatGPT" hint="Review other apps and sites you’ve signed in to with ChatGPT, and manage what they can access" value="0" onClick={() => onView('linked-apps')} />

      <h2 style={{ marginTop: 28, fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>Advanced security</h2>
      <SecRow title="Advanced account security" hint="Use stronger sign-in protections and additional safeguards to help prevent unauthorized access to your account" action="Enroll" onClick={() => window.open('https://chatgpt.com/settings/security', '_blank', 'noopener')} />
      <SecRow title="Lockdown mode" hint="Helps protect sensitive data from prompt-injection attacks by limiting features that can connect to the web or external services." toggle />

      <h2 style={{ marginTop: 28, fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>App security</h2>
      <SecRow title="Enforce CSP for custom apps" hint="When enabled, custom apps without a declared CSP get the same restricted default CSP they would in production instead of unrestricted network access." toggle />
      <SecRow title="Enable device code sign-in for Codex, Excel, PowerPoint, and Word" hint="Use device codes to sign in to Codex in remote or headless environments, or to ChatGPT in Excel, PowerPoint, and Word through your browser." toggle />
    </section>
  );
}

function BackLink({ onBack }: { onBack: () => void }) {
  return (
    <button type="button" onClick={onBack} className="flex items-center gap-2" style={{ fontSize: 14, color: 'var(--c-muted)', marginBottom: 12 }}>
      <ArrowLeft size={16} /> Back
    </button>
  );
}

function SessionsView({ onBack }: { onBack: () => void }) {
  const [out, setOut] = useState(false);
  return (
    <section>
      <BackLink onBack={onBack} />
      <h2 style={{ fontSize: 16, fontWeight: 500 }}>Active sessions</h2>
      <p style={{ marginTop: 4, fontSize: 14, color: 'var(--c-muted)' }}>Review devices with active sessions. Trusted devices can receive security notifications, such as sign-in approvals.</p>
      <div className="flex items-start justify-between py-4" style={{ borderTop: '1px solid var(--c-line)', marginTop: 16 }}>
        <div>
          <p style={{ fontSize: 14 }}>ChatGPT Web</p>
          <p style={{ fontSize: 14, color: 'var(--c-muted)' }}>Computer · windows · Nov 30, 2026 at 9:51 AM · Jeddah, 02</p>
          <p style={{ marginTop: 6, fontSize: 12, color: 'var(--c-dim)' }}>Current session</p>
        </div>
        <button type="button" onClick={() => setOut(true)} style={{ fontSize: 14, padding: '6px 14px', borderRadius: 9999, background: 'rgba(255,255,255,0.05)' }}>Log out</button>
      </div>
      <h2 style={{ marginTop: 28, fontSize: 16, fontWeight: 500 }}>Log out of all sessions</h2>
      <p style={{ marginTop: 4, fontSize: 14, color: 'var(--c-muted)' }}>Log out of all active sessions across all devices, including this session. This may take up to 30 minutes.</p>
      <button type="button" onClick={() => setOut(true)} style={{ marginTop: 12, height: 36, paddingInline: 16, borderRadius: 9999, background: 'rgba(255,255,255,0.05)', fontSize: 14 }}>Log out all</button>
      {out ? <p style={{ marginTop: 12, fontSize: 14, color: 'var(--c-muted)' }}>You’ve been signed out of this session.</p> : null}
    </section>
  );
}

function PasskeysView({ onBack }: { onBack: () => void }) {
  return (
    <section>
      <BackLink onBack={onBack} />
      <div className="flex items-center justify-between">
        <h2 style={{ fontSize: 16, fontWeight: 500 }}>Passkeys &amp; security keys</h2>
        <button type="button" onClick={() => window.open('https://chatgpt.com/settings/security?view=passkeys', '_blank', 'noopener')} style={{ fontSize: 14, padding: '6px 14px', borderRadius: 9999, background: 'rgba(255,255,255,0.05)' }}>Add</button>
      </div>
      <p style={{ marginTop: 4, fontSize: 14, color: 'var(--c-muted)' }}>See all the active security keys and passkeys</p>
      <h2 style={{ marginTop: 28, fontSize: 16, fontWeight: 500 }}>Get a YubiKey bundle</h2>
      <p style={{ marginTop: 4, fontSize: 14, color: 'var(--c-muted)' }}>Hardware security keys offer the strongest protection</p>
      <button type="button" onClick={() => window.open('https://www.yubico.com/', '_blank', 'noopener')} style={{ marginTop: 12, height: 36, paddingInline: 16, borderRadius: 9999, background: 'rgba(255,255,255,0.05)', fontSize: 14 }}>Order a YubiKey</button>
    </section>
  );
}

function PinView({ onBack }: { onBack: () => void }) {
  return (
    <section>
      <BackLink onBack={onBack} />
      <h2 style={{ fontSize: 16, fontWeight: 500 }}>Account PIN</h2>
      <p style={{ marginTop: 4, fontSize: 14, color: 'var(--c-muted)' }}>Use your account PIN to protect your locked chats across devices.</p>
      <h2 style={{ marginTop: 28, fontSize: 16, fontWeight: 500 }}>Create account PIN</h2>
      <p style={{ marginTop: 4, fontSize: 14, color: 'var(--c-muted)' }}>Create a PIN to lock and hide the chats you choose. Once locked, new messages in that chat won’t contribute to memory.</p>
      <button type="button" onClick={() => window.open('https://chatgpt.com/settings/security', '_blank', 'noopener')} style={{ marginTop: 12, height: 36, paddingInline: 16, borderRadius: 9999, background: 'rgba(255,255,255,0.05)', fontSize: 14 }}>Create a PIN</button>
    </section>
  );
}

function LinkedAppsView({ onBack }: { onBack: () => void }) {
  return (
    <section>
      <BackLink onBack={onBack} />
      <h2 style={{ fontSize: 16, fontWeight: 500 }}>Sign in with ChatGPT</h2>
      <p style={{ marginTop: 4, fontSize: 14, color: 'var(--c-muted)' }}>Review other apps and sites you’ve signed in to with ChatGPT, and manage what they can access</p>
      <p style={{ marginTop: 24, fontSize: 14, color: 'var(--c-muted)' }}>You haven’t used ChatGPT to sign into any websites or apps yet. Once you do, they’ll show up here.</p>
    </section>
  );
}

function HistoryView({ onBack }: { onBack: () => void }) {
  return (
    <section>
      <BackLink onBack={onBack} />
      <h2 style={{ fontSize: 16, fontWeight: 500 }}>Security history</h2>
      <p style={{ marginTop: 4, fontSize: 14, color: 'var(--c-muted)' }}>Review login activity and changes to your security settings.</p>
      <p style={{ marginTop: 20, fontSize: 14, fontWeight: 500 }}>November 30, 2026</p>
      <div style={{ marginTop: 8, borderTop: '1px solid var(--c-line)', paddingTop: 12 }}>
        <p style={{ fontSize: 14 }}>Logged into ChatGPT</p>
        <p style={{ fontSize: 14, color: 'var(--c-muted)' }}>Windows 10</p>
        <p style={{ fontSize: 12, color: 'var(--c-dim)' }}>Computer • 9:51 AM • Jeddah, 02</p>
      </div>
    </section>
  );
}

function ValuePill({ label, initial, options }: { label: string; initial: string; options: string[] }) {
  const key = 'settings:select:' + label;
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(() => { try { return localStorage.getItem(key) || initial; } catch { return initial; } });
  return (
    <div style={{ position: 'relative' }}>
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={label}
        onClick={() => setOpen((v) => !v)}
        style={{ height: 36, paddingInline: 14, borderRadius: 9999, background: 'var(--c-control)', color: 'var(--c-text)', fontSize: 14, whiteSpace: 'nowrap' }}>
        {value} <span style={{ color: 'var(--c-muted)' }}>⌄</span>
      </button>
      {open ? (
        <div role="listbox" aria-label={label} style={{ position: 'absolute', insetInlineEnd: 0, top: 40, zIndex: 20, background: 'var(--c-raised)', border: '1px solid var(--c-line)', borderRadius: 10, padding: 6, minWidth: 140 }}>
          {options.map((o) => (
            <button key={o} type="button" role="option" aria-selected={value === o}
              onClick={() => { setValue(o); setOpen(false); try { localStorage.setItem(key, o); } catch {} }}
              style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 6, fontSize: 14 }}>
              <span aria-hidden style={{ width: 14 }}>{value === o ? '✓' : ''}</span>{o}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function PersonalizationPage() {
  const [memOpen, setMemOpen] = useState(false);
  const [ciOpen, setCiOpen] = useState(false);
  const [ciText, setCiText] = useState(() => { try { return localStorage.getItem('settings:customInstructions') || ''; } catch { return ''; } });
  const [refPhoto, setRefPhoto] = useState(() => { try { return localStorage.getItem('settings:refPhoto') || ''; } catch { return ''; } });
  const [fullPhoto, setFullPhoto] = useState(() => { try { return localStorage.getItem('settings:fullPhoto') || ''; } catch { return ''; } });
  const refInput = useRef<HTMLInputElement>(null);
  const fullInput = useRef<HTMLInputElement>(null);
  const pickPhoto = (file: File | undefined, key: string, set: (v: string) => void) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { const v = String(reader.result || ''); set(v); try { localStorage.setItem(key, v); } catch {} };
    reader.readAsDataURL(file);
  };
  useEffect(() => {
    document.body.style.overflow = memOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [memOpen]);
  useEffect(() => {
    if (!memOpen) return;
    const onEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMemOpen(false); };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [memOpen]);
  const flags = ['Fast answers', 'Suggested prompts', 'Reference record history', 'Web search', 'ChatGPT Voice', 'Library search', 'Connector search'];
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'settings:customInstructions') setCiText(e.newValue || '');
      else if (e.key === 'settings:refPhoto') setRefPhoto(e.newValue || '');
      else if (e.key === 'settings:fullPhoto') setFullPhoto(e.newValue || '');
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  return (
    <section>
      <h2 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>ChatGPT memory</h2>
      <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>Configure how ChatGPT manages memory. <a href="https://help.openai.com/" target="_blank" rel="noopener" style={{ color: 'var(--c-link)', textDecoration: 'underline' }}>Learn more</a></p>
      <div className="flex items-start gap-4 py-3" style={{ borderTop: '1px solid var(--c-line)', marginTop: 8 }}>
        <div className="min-w-0 flex-1">
          <p style={{ fontSize: 14, fontWeight: 500 }}>Enable memory</p>
          <p style={{ fontSize: 14, color: 'var(--c-muted)' }}>Let ChatGPT personalize your experience based on your chats, files, and connected apps. <a href="https://help.openai.com/" target="_blank" rel="noopener" style={{ color: 'var(--c-link)', textDecoration: 'underline' }}>Learn more</a></p>
        </div>
        <Toggle label="Enable ChatGPT memory" />
      </div>
      <div className="flex items-start gap-4 py-3" style={{ borderTop: '1px solid var(--c-line)' }}>
        <div className="min-w-0 flex-1">
          <p style={{ fontSize: 14, fontWeight: 500 }}>Memory summary</p>
          <p style={{ fontSize: 14, color: 'var(--c-muted)' }}>View an overview of what ChatGPT has learned about you. Use <button type="button" onClick={() => document.getElementById('custom-instructions')?.scrollIntoView({ behavior: 'smooth' })} style={{ color: 'var(--c-link)', textDecoration: 'underline' }}>custom instructions</button> for information you’d like it to always keep in mind. You can still manage your old <button type="button" onClick={() => setMemOpen(true)} style={{ color: 'var(--c-link)', textDecoration: 'underline' }}>saved memories</button>.</p>
        </div>
        <button type="button" onClick={() => setMemOpen(true)} className="settings-pill" style={{ height: 36, paddingInline: 16, borderRadius: 9999, background: 'rgba(255,255,255,0.05)', fontSize: 14 }}>Manage</button>
      </div>
      <p style={{ fontSize: 14, color: 'var(--c-muted)', marginTop: 8 }}>ChatGPT may use Memory to personalize queries to search providers, such as Bing. <a href="https://help.openai.com/" target="_blank" rel="noopener" style={{ color: 'var(--c-link)', textDecoration: 'underline' }}>Learn more</a></p>

      <h2 style={{ marginTop: 72, fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>Reference photos</h2>
      <div className="flex items-start gap-4 py-3" style={{ borderTop: '1px solid var(--c-line)' }}>
        <div className="min-w-0 flex-1"><p style={{ fontSize: 14, fontWeight: 500 }}>Reference photo</p><p style={{ fontSize: 14, color: 'var(--c-muted)' }}>This is the photo that ChatGPT refers to when you create an image of yourself</p></div>
        <input ref={refInput} type="file" accept="image/*" hidden onChange={(e) => { pickPhoto(e.target.files?.[0], 'settings:refPhoto', setRefPhoto); e.target.value = ''; }} />
        <button type="button" onClick={() => refInput.current?.click()} className="settings-pill" style={{ height: 36, paddingInline: 16, borderRadius: 9999, background: 'rgba(255,255,255,0.05)', fontSize: 14 }}>{refPhoto ? 'Change' : 'Add'}</button>
      </div>
      <div className="flex items-start gap-4 py-3" style={{ borderTop: '1px solid var(--c-line)' }}>
        <div className="min-w-0 flex-1"><p style={{ fontSize: 14, fontWeight: 500 }}>Full-body reference photo</p><p style={{ fontSize: 14, color: 'var(--c-muted)' }}>Used to show how clothing and accessories look on you</p></div>
        <input ref={fullInput} type="file" accept="image/*" hidden onChange={(e) => { pickPhoto(e.target.files?.[0], 'settings:fullPhoto', setFullPhoto); e.target.value = ''; }} />
        <button type="button" onClick={() => fullInput.current?.click()} className="settings-pill" style={{ height: 36, paddingInline: 16, borderRadius: 9999, background: 'rgba(255,255,255,0.05)', fontSize: 14 }}>{fullPhoto ? 'Change' : 'Add'}</button>
      </div>

      <h2 style={{ marginTop: 72, fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>Base style and tone</h2>
      {[['Professional', 'Choose the overall tone of replies'], ['Warmth', 'Choose how friendly replies sound'], ['Enthusiasm', 'Choose how upbeat replies sound'], ['Emoji', 'Choose how often replies use emoji'], ['Visual answers', 'Choose between standard replies and replies with more visual or interactive content'], ['Headers and lists', 'Choose how often replies use headings and lists']].map(([t, h]) => (
        <div key={t} className="flex items-start gap-4 py-3" style={{ borderTop: '1px solid var(--c-line)' }}>
          <div className="min-w-0 flex-1"><p style={{ fontSize: 14, fontWeight: 500 }}>{t}</p><p style={{ fontSize: 14, color: 'var(--c-muted)' }}>{h}</p></div>
          <ValuePill label={t} initial={t === 'Professional' ? 'Professional' : 'Default'} options={t === 'Professional' ? ['Professional', 'Default'] : ['Default']} />
        </div>
      ))}

      <h2 id="custom-instructions" style={{ marginTop: 72, fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>Custom instructions</h2>
      <div className="flex items-start gap-4 py-3" style={{ borderTop: '1px solid var(--c-line)' }}>
        <div className="min-w-0 flex-1"><p style={{ fontSize: 14, fontWeight: 500 }}>ChatGPT</p><p style={{ fontSize: 14, color: 'var(--c-muted)' }}>Give ChatGPT extra instructions and context for all chats. <a href="https://help.openai.com/" target="_blank" rel="noopener" style={{ color: 'var(--c-link)', textDecoration: 'underline' }}>Learn more</a></p></div>
        <button type="button" onClick={() => setCiOpen(true)} className="settings-pill" style={{ height: 36, paddingInline: 16, borderRadius: 9999, background: 'rgba(255,255,255,0.05)', fontSize: 14 }}>Edit</button>
      </div>

      <h2 style={{ marginTop: 72, fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>Additional ChatGPT settings</h2>
      {flags.map((f) => (
        <div key={f} className="flex items-center gap-4 py-3" style={{ borderTop: '1px solid var(--c-line)' }}>
          <div className="min-w-0 flex-1">
            <p style={{ fontSize: 14, fontWeight: 500 }}>{f}</p>
            <p style={{ fontSize: 14, color: 'var(--c-muted)' }}>{f === 'Fast answers' ? 'ChatGPT can sometimes use its general knowledge to give fast, in-depth answers. These aren’t personalized and don’t use your memory.' : f === 'Suggested prompts' ? 'ChatGPT can suggest prompts using your chats, Pages, files, and connected apps you can access.' : f === 'Reference record history' ? 'Let ChatGPT reference all previous recording transcripts and notes when responding.' : f === 'Web search' ? 'Let ChatGPT automatically search the web for answers' : f === 'ChatGPT Voice' ? 'Enable Voice in ChatGPT' : f === 'Library search' ? 'Allow ChatGPT to automatically search Library files for answers' : 'Let ChatGPT automatically search connected sources for answers'}</p>
          </div>
          <Toggle label={'Enable ' + f} initial={['Fast answers', 'Suggested prompts', 'Reference record history', 'Web search', 'ChatGPT Voice'].includes(f)} />
        </div>
      ))}
      {ciOpen ? (
        <Modal title="Custom instructions" width={560} height={320} onClose={() => setCiOpen(false)}
          footer={<><ModalButton onClick={() => setCiOpen(false)}>Cancel</ModalButton><ModalButton primary onClick={() => { try { localStorage.setItem('settings:customInstructions', ciText); } catch {} setCiOpen(false); }}>Save</ModalButton></>}>
          <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>What should ChatGPT know about you and how should it respond?</p>
          <textarea value={ciText} onChange={(e) => setCiText(e.target.value)} aria-label="Custom instructions" style={{ marginTop: 10, width: '100%', height: 170, borderRadius: 12, background: 'var(--c-control)', color: 'var(--c-text)', padding: 12, fontSize: 14, resize: 'none' }} />
        </Modal>
      ) : null}
      {memOpen ? (
        <Modal title="Saved memories" width={520} onClose={() => setMemOpen(false)}>
          <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>No saved memories yet</p>
          <div className="flex justify-end" style={{ marginTop: 20 }}>
            <button type="button" onClick={() => setMemOpen(false)} style={{ height: 32, padding: '6px 16px', borderRadius: 9999, background: 'rgb(237,237,237)', color: 'rgb(13,13,13)', fontSize: 16 }}>Close</button>
          </div>
        </Modal>
      ) : null}
    </section>
  );
}

type KItem = { label: string; hint: string; keys: string; alt?: string; group?: string };
function KeyboardPage() {
  const [data, setData] = useState<{ filters: string[]; items: KItem[] } | null>(null);
  const [filter, setFilter] = useState('All');
  const [q, setQ] = useState('');
  const [edit, setEdit] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState('');

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== 'settings:keyboard') return;
      try {
        const saved = JSON.parse(e.newValue || '{}') as Record<string, string>;
        setData((d) => d ? { ...d, items: d.items.map((x) => ({ ...x, keys: saved[x.label] || x.keys })) } : d);
      } catch {}
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  useEffect(() => {
    fetch('/settings/keyboard-data.json').then((r) => r.json()).then((d) => {
      try { const raw = localStorage.getItem('settings:keyboard'); if (raw) { const saved = JSON.parse(raw) as Record<string, string>; d.items = d.items.map((x: KItem) => saved[x.label] ? { ...x, keys: saved[x.label] } : x); } } catch {}
      setData(d);
    }).catch(() => { setFailed(true); setData({ filters: [], items: [] }); });
  }, []);

  useEffect(() => {
    if (edit === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setEdit(null); setPending(''); return; }
      if (e.key === 'Enter') { commit(); return; }
      if (['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) return;
      const parts: string[] = [];
      if (e.ctrlKey) parts.push('Ctrl');
      if (e.metaKey) parts.push('⌘');
      if (e.altKey) parts.push('Alt');
      if (e.shiftKey) parts.push('Shift');
      parts.push(e.key.length === 1 ? e.key.toUpperCase() : e.key);
      setPending(parts.join('+'));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const commit = () => {
    if (edit === null) return;
    setData((d) => d ? { ...d, items: d.items.map((x) => x.label === edit ? { ...x, keys: pending || 'Unassigned' } : x) } : d);
    try { const raw = localStorage.getItem('settings:keyboard'); const saved = raw ? JSON.parse(raw) : {}; saved[edit] = pending || 'Unassigned'; localStorage.setItem('settings:keyboard', JSON.stringify(saved)); } catch {}
    setEdit(null); setPending('');
  };

  const items = (data?.items ?? []).filter((i) => (filter === 'All' || i.group === filter) && (!q || (i.label + i.hint).toLowerCase().includes(q.toLowerCase())));
  const groupsK = (data?.filters ?? []).filter((f) => f !== 'All').map((g) => ({ g, rows: items.filter((i) => i.group === g) })).filter((x) => x.rows.length);
  if (!data) return <p style={{ fontSize: 14, color: 'var(--c-dim)' }}>Loading…</p>;
  if (failed) return (
    <div className="flex items-center justify-between py-3" style={{ borderTop: '1px solid var(--c-line)' }}>
      <span style={{ fontSize: 14 }}>Couldn’t load keyboard shortcuts</span>
      <button type="button" className="settings-pill" onClick={() => { setFailed(false); setData(null); fetch('/settings/keyboard-data.json').then((r) => r.json()).then(setData).catch(() => { setFailed(true); setData({ filters: [], items: [] }); }); }} style={{ height: 36, paddingInline: 16, borderRadius: 9999, background: 'rgba(255,255,255,0.05)', fontSize: 14 }}>Retry</button>
    </div>
  );
  return (
    <section>
      <div className="relative">
        <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search shortcuts" placeholder="Search shortcuts"
          style={{ width: '100%', height: 44, borderRadius: 22, border: 'none', background: 'var(--c-control)', color: 'var(--c-text)', fontSize: 14, paddingInline: 40 }} />
        <span className="pointer-events-none absolute inset-y-0 grid place-items-center" style={{ insetInlineStart: 14, color: 'var(--c-muted)' }}><Icon name="search" size={16} /></span>
        <span className="absolute grid place-items-center" style={{ insetInlineEnd: 8, top: 8, width: 28, height: 28, borderRadius: 8, background: 'rgba(255,255,255,0.08)', color: 'var(--c-muted)' }}><Keyboard size={16} /></span>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {(data?.filters ?? []).map((f) => (
          <button key={f} type="button" onClick={() => setFilter(f)}
            style={{ height: 36, paddingInline: 14, borderRadius: 18, fontSize: 14,
              background: filter === f ? 'var(--c-text)' : 'var(--c-raised)',
              color: filter === f ? 'var(--c-body)' : 'var(--c-text)' }}>{f}</button>
        ))}
      </div>

      {groupsK.map((grp) => (
      <div key={grp.g}>
      <h2 style={{ marginTop: 24, fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{grp.g}</h2>
      <div>
        {grp.rows.map((it) => (
          <div key={it.label} className="flex items-start gap-4 py-3" style={{ borderTop: '1px solid var(--c-line)' }}>
            <div className="min-w-0" style={{ flex: '1 1 52%', maxWidth: '52%' }}>
              <p style={{ fontSize: 14, lineHeight: '20px' }}>{it.label}</p>
              <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>{it.hint}</p>
            </div>
            {edit === it.label ? (
              <div className="flex shrink-0 items-center gap-2">
                <div tabIndex={0} style={{ minWidth: 152, height: 32, borderRadius: 8, border: '1px solid rgb(2,133,255)', background: 'var(--c-control)', color: pending ? 'var(--c-text)' : 'var(--c-dim)', fontSize: 13, display: 'grid', placeItems: 'center' }}>
                  {pending || 'Press shortcut'}
                </div>
                <button type="button" onClick={() => { setEdit(null); setPending(''); }} style={{ fontSize: 14 }}>Cancel</button>
              </div>
            ) : (
              <div className="flex shrink-0 items-center gap-1">
                {(it.keys && it.keys !== 'Unassigned') ? (
                  <button type="button" onClick={() => { setEdit(it.label); setPending(it.keys); }}
                    style={{ height: 32, paddingInline: 10, borderRadius: 8, background: 'var(--c-raised)', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                    {it.keys}{it.label === 'Send message' ? <span style={{ color: 'var(--c-muted)' }}>⌄</span> : null}
                  </button>
                ) : (
                  <span style={{ fontSize: 14, color: 'var(--c-muted)', marginInlineEnd: 8 }}>Unassigned</span>
                )}
                {it.alt ? <span style={{ height: 32, paddingInline: 10, borderRadius: 8, background: 'var(--c-raised)', fontSize: 13, display: 'flex', alignItems: 'center' }}>{it.alt}</span> : null}
                <button type="button" onClick={() => { setEdit(it.label); setPending(it.keys); }} aria-label={`Change shortcut for ${it.label}`} className="settings-hover" style={{ width: 36, height: 36, borderRadius: 8, display: 'grid', placeItems: 'center' }}><Pencil size={16} /></button>
                <span style={{ flex: 1 }} />
                {(it.keys && it.keys !== 'Unassigned') ? (
                  <button type="button" onClick={() => { setData((d) => d ? { ...d, items: d.items.map((x) => x.label === it.label ? { ...x, keys: 'Unassigned' } : x) } : d); try { const raw = localStorage.getItem('settings:keyboard'); const saved = raw ? JSON.parse(raw) : {}; saved[it.label] = 'Unassigned'; localStorage.setItem('settings:keyboard', JSON.stringify(saved)); } catch {} }} aria-label={`Clear shortcut for ${it.label}`} className="settings-hover" style={{ width: 36, height: 36, borderRadius: 8, display: 'grid', placeItems: 'center' }}><Trash2 size={16} /></button>
                ) : null}
              </div>
            )}
          </div>
        ))}
      </div>
      </div>
      ))}
    </section>
  );
}

function UsagePage({ usage }: { usage?: UsageSummary }) {
  const [tab, setTab] = useState<'overview' | 'analytics'>('overview');
  const [resetTab, setResetTab] = useState<'available' | 'history'>('available');
  return (
    <section>
      <div className="flex gap-1">
        {(['overview', 'analytics'] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)}
            style={{ height: 36, paddingInline: 16, borderRadius: 9999, fontSize: 14, textTransform: 'capitalize',
              background: tab === t ? 'var(--c-control)' : 'transparent',
              color: tab === t ? 'var(--c-text)' : 'var(--c-dim)' }}>{t}</button>
        ))}
      </div>

      {tab === 'analytics' ? (
        <>
          <h2 style={{ marginTop: 28, fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>Usage history</h2>
          <p style={{ marginTop: 4, fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>See how plan usage and credits were consumed in Work, Codex, and other agentic tasks. Conversations in Chat are not included.</p>
          <div className="mt-3 flex items-center justify-between">
            <div className="flex gap-1">
              {['7d', '30d'].map((r) => (
                <span key={r} style={{ fontSize: 12, padding: '2px 8px', borderRadius: 9999, background: r === '30d' ? 'var(--c-raised)' : 'transparent', color: 'var(--c-dim)' }}>{r}</span>
              ))}
            </div>
            <span style={{ fontSize: 12, color: 'var(--c-dim)' }}>By feature</span>
          </div>
          <p style={{ marginTop: 12, fontSize: 14, color: 'var(--c-muted)' }}>Recorded in this workspace</p>
          {usage && usage.messages > 0 ? (
            <>
              <div style={{ marginTop: 12, borderRadius: 12, background: 'var(--c-raised)', padding: 16, fontSize: 14 }}>
                <p>{usage.messages.toLocaleString()} assistant replies · {usage.totalTokens.toLocaleString()} tokens</p>
                <p style={{ marginTop: 4, color: 'var(--c-muted)' }}>{usage.promptTokens.toLocaleString()} input · {usage.completionTokens.toLocaleString()} output</p>
              </div>
              {usage.byModel.length > 0 ? (
                <div style={{ marginTop: 12 }}>
                  {usage.byModel.map((row) => (
                    <div key={row.model} className="flex items-center justify-between" style={{ borderTop: '1px solid var(--c-line)', paddingBlock: 10, fontSize: 14 }}>
                      <span className="truncate">{row.model}</span>
                      <span style={{ color: 'var(--c-muted)', whiteSpace: 'nowrap' }}>{row.count} · {row.tokens.toLocaleString()} tokens</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </>
          ) : (
            <div style={{ marginTop: 12, borderRadius: 12, background: 'var(--c-raised)', padding: 16, fontSize: 14, color: 'var(--c-muted)' }}>No usage recorded yet</div>
          )}

          <h2 style={{ marginTop: 28, fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>Plan usage history</h2>
          <div className="mt-2 flex justify-end gap-3" style={{ fontSize: 12, color: 'var(--c-dim)' }}><span>By feature</span><span>5-hour limits</span><span>Weekly limits</span></div>
          {['5-hour limits', 'Weekly limits'].map((t) => (
            <div key={t} className="flex items-center justify-between py-3" style={{ borderTop: '1px solid var(--c-line)' }}>
              <span style={{ fontSize: 14 }}>{t}</span>
              <span style={{ fontSize: 14, color: 'var(--c-muted)' }}>Limit history isn’t available yet</span>
            </div>
          ))}

          <h2 style={{ marginTop: 28, fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>Tool activity</h2>
          <p style={{ marginTop: 4, fontSize: 14, color: 'var(--c-muted)' }}>See which plugins and skills were used over time.</p>
          <div className="mt-2 flex justify-end gap-2" style={{ fontSize: 12, color: 'var(--c-dim)' }}><span>7d</span><span>30d</span></div>
          {usage && (usage.tools.search + usage.tools.deep + usage.tools.image) > 0 ? (
            <div style={{ marginTop: 12 }}>
              {([['Web search', usage.tools.search], ['Deep research', usage.tools.deep], ['Image generation', usage.tools.image]] as const).map(([label, count]) => (
                <div key={label} className="flex items-center justify-between" style={{ borderTop: '1px solid var(--c-line)', paddingBlock: 10, fontSize: 14 }}>
                  <span>{label}</span>
                  <span style={{ color: 'var(--c-muted)' }}>{count} run{count === 1 ? '' : 's'}</span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ marginTop: 12, fontSize: 14, color: 'var(--c-muted)' }}>No plugin calls or skills used during this period</p>
          )}

          <h2 style={{ marginTop: 28, fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>Messages</h2>
          <p style={{ marginTop: 4, fontSize: 14, color: 'var(--c-muted)' }}>Track the number of messages sent over time</p>
          <div className="mt-2 flex justify-end gap-2" style={{ fontSize: 12, color: 'var(--c-dim)' }}><span>By model</span><span>By surface</span></div>
          <p style={{ marginTop: 12, fontSize: 14, color: 'var(--c-muted)' }}>{usage?.messages ? `${usage.messages.toLocaleString()} assistant replies recorded` : 'No messages recorded yet'}</p>
        </>
      ) : (
        <>
      <h2 style={{ marginTop: 28, fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>Your plan</h2>
      <div className="flex items-start justify-between gap-4 py-3">
        <div>
          <p style={{ fontSize: 16, lineHeight: '24px' }}>ChatGPT Free</p>
          <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>SAR 0 / month</p>
        </div>
        <button type="button" className="settings-pill" onClick={() => window.open('https://chatgpt.com/pricing', '_blank', 'noopener')} style={{ height: 36, paddingInline: 16, borderRadius: 9999, fontSize: 14, background: 'rgba(255,255,255,0.05)' }}>View plans</button>
      </div>

      <h2 style={{ marginTop: 24, fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>Plan limits</h2>
      <p style={{ marginTop: 4, fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>
        Shared across Codex, Work, Workspace Agents, and ChatGPT for Excel. Chat conversations are not included. To increase usage, <a href="https://help.openai.com/" target="_blank" rel="noopener" style={{ color: 'var(--c-link)', textDecoration: 'underline' }}>upgrade your plan</a>.
      </p>

      <div style={{ marginTop: 16, borderRadius: 12, border: '1px solid var(--c-line)', padding: 16 }}>
        <div className="flex items-center justify-between">
          <p style={{ fontSize: 14, lineHeight: '20px' }}>Monthly usage limit</p>
          <p style={{ fontSize: 14, color: 'var(--c-muted)' }}>100% remaining</p>
        </div>
        <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>Resets in 30d 0h</p>
        <div style={{ marginTop: 10, height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.18)' }}>
          <div style={{ width: '100%', height: 6, borderRadius: 999, background: 'rgb(237,237,237)' }} />
        </div>
      </div>

      <h2 style={{ marginTop: 32, fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>Usage limit resets</h2>
      <p style={{ marginTop: 4, fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>Use a reset to restore your 5-hour limit, weekly limit, or both</p>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex gap-1">
          {(['available', 'history'] as const).map((t) => (
            <button key={t} type="button" onClick={() => setResetTab(t)}
              style={{ height: 28, paddingInline: 8, borderRadius: 6, fontSize: 14, textTransform: 'capitalize',
                background: resetTab === t ? 'var(--c-raised)' : 'transparent',
                color: resetTab === t ? 'var(--c-text)' : 'var(--c-dim)' }}>
              {t === 'available' ? 'Available\u00a0 0' : 'History'}
            </button>
          ))}
        </div>
        <span style={{ fontSize: 14, color: 'var(--c-muted)' }}>Past 30 days</span>
      </div>
        </>
      )}
      <p style={{ marginTop: 16, fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>
        {resetTab === 'available' ? 'No banked reset activity in the past 30 days' : 'No banked reset activity in the past 30 days'}
      </p>
    </section>
  );
}
