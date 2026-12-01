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
            style={{ width: 64, height: 64, left: '50%', top: 45, transform: 'translateX(-50%)', borderRadius: 16, background: 'rgba(0,0,0,0.55)' }}
          >
            {/* الأيقونة الحقيقية من الالتقاط: فقاعة دائرية بذيل وعلامة صحّ. */}
            <svg width={32} height={32} viewBox="0 0 20 20" fill="currentColor" aria-hidden style={{ color: '#fff' }}>
              <path d="M16.853 7.061a.666.666 0 0 1 .855.392c.296.797.457 1.655.457 2.548 0 3.659-2.665 6.69-6.198 7.514a.666.666 0 0 1-.303-1.296c2.994-.698 5.17-3.239 5.171-6.218 0-.731-.132-1.433-.374-2.085a.665.665 0 0 1 .392-.855M2.292 7.453a.665.665 0 0 1 1.247.463A6 6 0 0 0 3.165 10c0 1.414.567 2.35 1.282 3.764.087.171.111.368.07.555l-.327 1.469 1.59-.411.144-.025a.8.8 0 0 1 .287.029l.137.05.51.235c.505.221.995.402 1.494.528a.666.666 0 0 1-.326 1.29c-.727-.183-1.41-.462-2.085-.776l-2.205.573a.832.832 0 0 1-1.02-.985l.463-2.09C2.537 12.953 1.835 11.729 1.835 10c0-.893.161-1.751.457-2.548M9.999 2.252a8.05 8.05 0 0 1 4.954 1.678q.219.151.426.317a.665.665 0 0 1-.83 1.039 6 6 0 0 0-.364-.27l-.017-.011-.016-.013A6.72 6.72 0 0 0 10 3.582c-1.758 0-3.35.644-4.523 1.682a.665.665 0 0 1-.881-.996c1.414-1.251 3.319-2.016 5.404-2.016" />
              <path d="M8.15 9.95l1.45 1.45 2.7-2.8" fill="none" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" />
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
