import { useEffect } from 'react';

/*
 * نافذة المحادثة المؤقتة — مقاسة من الالتقاط الحيّ:
 *   481×407 · نصف قطر 16 · رأس متدرّج 128 مع أيقونة 48
 *   العنوان 20/600 · الشرح 16/26 #cdcdcd · Continue 108×36 أبيض
 *   وسطر السلامة أسفل يمين الشاشة 12/16.
 */
export function TempChatModal({ onClose, onContinue }: { onClose: () => void; onContinue: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[210]" style={{ background: 'rgba(0,0,0,0.35)' }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div
        role="dialog"
        aria-label="Temporary chat"
        className="absolute overflow-hidden"
        style={{ width: 481, maxWidth: '92vw', height: 407, left: '50%', top: 248, transform: 'translateX(-50%)', borderRadius: 16, background: 'var(--c-modal)', boxShadow: '0 20px 60px rgba(0,0,0,0.65)' }}
      >
        <div
          aria-hidden
          style={{
            height: 128,
            position: 'relative',
            background:
              'radial-gradient(120px 90px at 30% 40%, rgba(126,164,255,0.75), transparent 70%), radial-gradient(140px 110px at 72% 30%, rgba(120,86,220,0.7), transparent 70%), radial-gradient(180px 120px at 55% 90%, rgba(58,96,190,0.7), transparent 75%), #1a2440',
            filter: 'saturate(1.1)',
          }}
        >
          <button type="button" aria-label="Close" onClick={onClose} className="absolute grid h-8 w-8 place-items-center rounded-full" style={{ right: 12, top: 10, color: '#fff' }}>
            <svg width={18} height={18} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.7} aria-hidden><path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" /></svg>
          </button>
          <span
            className="absolute grid place-items-center"
            style={{ width: 48, height: 48, left: '50%', top: 44, transform: 'translateX(-50%)', borderRadius: 9999, background: 'rgba(0,0,0,0.55)' }}
          >
            <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={1.5} aria-hidden>
              <path d="M4.5 8.5a7.5 7.5 0 1115 0v6a7.5 7.5 0 01-7.5 7.5H6a1.5 1.5 0 01-1.5-1.5v-12z" />
              <path d="M9 10h6M9 14h4" strokeLinecap="round" />
            </svg>
          </span>
        </div>
        <div style={{ padding: '32px 32px 28px', textAlign: 'center' }}>
          <h2 style={{ fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>Temporary chat</h2>
          <p style={{ marginTop: 10, fontSize: 16, lineHeight: '26px', color: 'var(--c-muted)' }}>
            This chat won’t appear in history. You can choose whether ChatGPT uses files, plugins, and custom instructions to personalize replies.
          </p>
          <button
            type="button"
            onClick={onContinue}
            className="mx-auto mt-5 flex items-center justify-center rounded-full"
            style={{ minWidth: 108, height: 36, paddingInline: 20, background: 'var(--c-text)', color: 'var(--c-body)', fontSize: 14, fontWeight: 500 }}
          >
            Continue
          </button>
        </div>
      </div>
      <p className="fixed bottom-6 end-6" style={{ fontSize: 12, lineHeight: '16px', color: 'var(--c-muted)' }}>
        For safety, we may keep a copy of this chat for up to 30 days.
      </p>
    </div>
  );
}
