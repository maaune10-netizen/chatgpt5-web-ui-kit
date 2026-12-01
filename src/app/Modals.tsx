import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import { C, FONT, MENU_SHADOW } from '../lib/tokens';
import { AuthForm } from './Auth';
import { copyText } from '../lib/clipboard';

/* ————— غلاف النافذة ————— */
function Overlay({
  onClose,
  children,
  width = 448,
  align = 'center',
  label,
}: {
  onClose: () => void;
  children: React.ReactNode;
  width?: number;
  align?: 'center' | 'top';
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const target = ref.current?.querySelector<HTMLElement>('[data-autofocus]') || ref.current?.querySelector<HTMLElement>('button, input, textarea, select, a[href]');
    target?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key !== 'Tab') return;
      const el = ref.current;
      if (!el) return;
      const f = Array.from(el.querySelectorAll<HTMLElement>('button, input, textarea, select, a[href]')).filter((x) => !x.hasAttribute('disabled'));
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [onClose]);

  return (
    <div
      className={'fixed inset-0 z-[100] flex justify-center bg-black/60 backdrop-blur-[2px] ' + (align === 'center' ? 'items-center' : 'items-start pt-[8vh]')}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={label}
    >
      <div
        ref={ref}
        onClick={(e) => e.stopPropagation()}
        className="overflow-y-auto overflow-x-hidden rounded-2xl"
        style={{ width, background: 'var(--c-modal)', boxShadow: MENU_SHADOW, border: `1px solid ${C.line}`, maxHeight: '85vh' }}
      >
        {children}
      </div>
    </div>
  );
}

/* ————— نافذة تسجيل الدخول — من لقطة chatgpt.com1 (٢١ أكتوبر) —————
 *
 * ولا ترويسة مصوّرة: كان في نسختنا مستطيل ١٩٧ بكسل، وليس في التصميم.
 * والمحتوى كله من `AuthForm` — وهو نفس ما ستستعمله صفحة `/auth/login`.
 */
export function LoginModal({ onClose, onLogin }: { onClose: () => void; onLogin: (email?: string) => void }) {
  return (
    <Overlay onClose={onClose} width={448} label="Log in or sign up">
      <div className="relative py-9">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute end-3 top-3 grid h-8 w-8 place-items-center rounded-lg hover:bg-white/10"
          style={{ color: C.muted }}
        >
          <Icon name="close" size={18} />
        </button>
        <AuthForm onContinue={onLogin} />
      </div>
    </Overlay>
  );
}

/* ————— نافذة المشاركة — 646x627 ————— */
export function ShareModal({ onClose, title, body, onCreate, onRevoke }: { onClose: () => void; title: string; body: string; onCreate?: () => Promise<string | null>; onRevoke?: (url: string) => Promise<boolean> }) {
  const [copied, setCopied] = useState(false);
  const [shareLink, setShareLink] = useState('');
  const [revoked, setRevoked] = useState(false);
  useEffect(() => {
    let alive = true;
    if (!shareLink && onCreate) void onCreate().then((url) => { if (alive && url) setShareLink(url); });
    return () => { alive = false; };
  }, []);
  const link = shareLink || (typeof location !== 'undefined' ? location.href : '');

  const options: Array<{ icon: string; label: string; act: () => void }> = [
    {
      icon: 'link',
      label: 'Copy link',
      act: () => {
        if (revoked) return;
        void copyText(link).then((ok) => {
          setCopied(ok);
          if (ok) window.setTimeout(() => setCopied(false), 1500);
        });
      },
    },
    { icon: 'linkExternal', label: 'X', act: () => window.open('https://x.com/intent/post?text=' + encodeURIComponent(title), '_blank') },
    { icon: 'linkedin', label: 'LinkedIn', act: () => window.open('https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(link), '_blank') },
    { icon: 'microsoft', label: 'Reddit', act: () => window.open('https://www.reddit.com/submit?title=' + encodeURIComponent(title), '_blank') },
    {
      icon: 'download',
      label: 'Download',
      act: () => {
        const blob = new Blob([`# ${title}\n\n${body}`], { type: 'text/markdown' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = title.replace(/[^\w\u0600-\u06FF -]/g, '') + '.md';
        a.click();
        URL.revokeObjectURL(a.href);
      },
    },
  ];

  return (
    <Overlay onClose={onClose} width={646} label="Share">
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: `1px solid ${C.line}` }}>
        <h2 style={{ fontSize: 18, fontWeight: 600 }}>Share</h2>
        <button type="button" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-white/10" aria-label="Close">
          <Icon name="close" size={18} />
        </button>
      </div>

      <div className="p-4">
        <div className="rounded-xl" style={{ background: 'var(--c-modal-2)', border: `1px solid ${C.line}` }}>
          <div className="px-4 py-3" style={{ borderBottom: `1px solid ${C.line}` }}>
            <p style={{ fontSize: 15, fontWeight: 600 }}>{title}</p>
          </div>
          <div className="max-h-56 overflow-hidden px-4 py-3" style={{ fontSize: 13, lineHeight: '19px', color: C.muted, whiteSpace: 'pre-wrap' }}>
            {body.slice(0, 600) || 'Empty conversation.'}
          </div>
          <div className="flex justify-end px-4 py-2" style={{ borderTop: `1px solid ${C.line}` }}>
            <span style={{ fontFamily: FONT.sans, fontSize: 13, fontWeight: 600, color: C.faint }}>ChatGPT</span>
          </div>
        </div>

        <div className="mt-6 flex items-start justify-center gap-6">
          {options.map((o) => (
            <button key={o.label} type="button" onClick={o.act} className="flex w-20 flex-col items-center gap-2 rounded-lg py-2 hover:bg-white/[0.06]">
              <span className="grid h-10 w-10 place-items-center rounded-full" style={{ background: C.raised }}>
                <Icon name={o.icon} size={20} />
              </span>
              <span style={{ fontSize: 12, color: C.muted }}>{o.label}</span>
            </button>
          ))}
        </div>
        {copied && (
          <p className="mt-3 text-center" style={{ fontSize: 12, color: 'var(--c-ok)' }}>
            Link copied
          </p>
        )}
        {shareLink.includes('/s/') && (
          <div className="mt-4 text-center">
            {revoked ? (
              <p style={{ fontSize: 12, color: 'var(--c-muted)' }}>Link revoked</p>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (!onRevoke) return;
                  void onRevoke(shareLink).then((ok) => { if (ok) setRevoked(true); });
                }}
                style={{ fontSize: 12, color: 'var(--c-muted)', textDecoration: 'underline' }}
              >
                Revoke link
              </button>
            )}
          </div>
        )}
      </div>
    </Overlay>
  );
}

/* ————— نافذة البحث — 665x431 ————— */
export function SearchModal({
  onClose,
  conversations,
  onPick,
}: {
  onClose: () => void;
  conversations: Array<{ id: string; title: string; updatedAt: number; messages?: Array<{ content: string }> }>;
  onPick: (id: string) => void;
}) {
  const [q, setQ] = useState('');
  const [idx, setIdx] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [onClose]);

  useEffect(() => { setIdx(-1); }, [q]);
  useEffect(() => {
    if (idx < 0) return;
    listRef.current?.querySelector<HTMLElement>(`[data-search-index="${idx}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [idx]);

  const needle = q.toLowerCase();
  const hits = conversations
    .filter((c) => c.title.trim() && c.title !== 'New chat' && c.title !== 'Temporary chat')
    .filter((c) => c.title.toLowerCase().includes(needle) || (c.messages || []).some((m) => m.content.toLowerCase().includes(needle)))
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .slice(0, 12);

  return (
    <div className="fixed inset-0 z-[200]" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(hits.length - 1, i + 1)); }
        if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); }
        if (e.key === 'Enter' && idx >= 0 && hits[idx]) { onPick(hits[idx].id); onClose(); }
        if (e.key === 'Tab') {
          const dialog = e.currentTarget.querySelector('[role=dialog]');
          if (!dialog) return;
          const f = Array.from(dialog.querySelectorAll<HTMLElement>('button, input, a[href]')).filter((x) => !x.hasAttribute('disabled'));
          if (!f.length) return;
          const first = f[0], last = f[f.length - 1];
          if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
          else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        }
      }}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Global search"
        className="absolute overflow-hidden"
        style={{ width: 720, maxWidth: '92vw', height: 'min(460px, calc(100dvh - 32px))', left: '50%', top: 'min(220px, max(16px, calc(100dvh - 476px)))', transform: 'translateX(-50%)', background: 'var(--c-menu-solid)', borderRadius: 20, boxShadow: '0 10px 40px rgba(0,0,0,0.6)', display: 'flex', flexDirection: 'column' }}
      >
        <div className="flex items-center" style={{ paddingInline: 24, height: 64 }}>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search…"
            aria-label="Search"
            className="flex-1 bg-transparent outline-none"
            style={{ fontSize: 18, lineHeight: '24px', color: 'var(--c-text)', outline: 'none' }}
          />
          <button type="button" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10" aria-label="Close">
            <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden><path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" /></svg>
          </button>
        </div>
        <div ref={listRef} className="overflow-y-auto" style={{ flex: 1, minHeight: 0, paddingInline: 8, paddingBottom: 12 }}>
          <p style={{ paddingInline: 16, marginTop: 12, marginBottom: 9, fontSize: 14, lineHeight: '20px', fontWeight: 500, color: 'var(--c-muted)' }}>{q ? 'Chats' : 'Recent chats'}</p>
          {hits.length === 0 ? (
            <p style={{ padding: '24px 16px', fontSize: 14, color: 'var(--c-dim)' }}>No chats found.</p>
          ) : hits.map((c, i) => (
            <button
              key={c.id}
              type="button"
              data-search-index={i}
              onClick={() => { onPick(c.id); onClose(); }}
              className="flex w-full items-center gap-3 rounded-xl px-4 text-start hover:bg-white/[0.07]"
              style={{ height: 50, fontSize: 16, lineHeight: '24px', background: i === idx ? 'rgba(255,255,255,0.08)' : undefined }}
            >
              <span aria-hidden style={{ width: 20, height: 20, borderRadius: 9999, border: '1.5px solid rgba(255,255,255,0.5)', flex: 'none' }} />
              <span className="min-w-0 flex-1 truncate" dir="auto">{c.title}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ————— نافذة الترقية ————— */
export function UpgradeModal({ onClose }: { onClose: () => void }) {
  const rows = [
    ['chatgpt', 'ChatGPT Plus', 'Our smartest model & more', 'Upgrade'],
    ['chatgpt', 'ChatGPT', 'Great for everyday tasks', ''],
  ];
  return (
    <Overlay onClose={onClose} width={420} label="Upgrade your plan">
      <div className="p-5">
        <h2 style={{ fontSize: 18, fontWeight: 600 }}>Upgrade your plan</h2>
        <p className="mt-1" style={{ fontSize: 13, color: C.muted }}>
          This is a UI kit — no payment is taken.
        </p>
        <div className="mt-4 space-y-2">
          {rows.map(([icon, title, sub, cta]) => (
            <div key={title} className="flex items-center gap-3 rounded-xl px-3 py-3" style={{ background: C.raised }}>
              <Icon name={icon} size={20} />
              <div className="flex-1">
                <p style={{ fontSize: 14, fontWeight: 600 }}>{title}</p>
                <p style={{ fontSize: 12, color: C.muted }}>{sub}</p>
              </div>
              {cta ? (
                <span className="rounded-full px-3 py-1 text-xs" style={{ background: 'var(--c-active)' }}>
                  {cta}
                </span>
              ) : null}
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-full py-2.5 text-sm font-medium"
          style={{ background: 'var(--c-text)', color: 'var(--c-body)' }}
        >
          Close
        </button>
      </div>
    </Overlay>
  );
}
