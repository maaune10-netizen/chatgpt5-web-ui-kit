import { useState } from 'react';
import { copyText } from '../lib/clipboard';
import { Lock, Pencil, Upload } from 'lucide-react';
import { useAccount } from '../lib/accountStore';

/**
 * الصفحة العامة للملف الشخصي — `/profile`.
 * الأرقام من التقاط حيّ (950×955): الأفاتار 112، الإحصاءات 660×124،
 * العرض 660، وبطاقة Showcase 660×240.
 * الحساب الحالي بلا بيانات عرض، فالأرقام أصفار كما في الموقع.
 */
export function ProfilePage({ onEdit, onOpenSidebar }: { onEdit: () => void; onOpenSidebar?: () => void }) {
  const account = useAccount();
  const [copied, setCopied] = useState(false);
  const [isPrivate, setIsPrivate] = useState(true);
  const [activityTab, setActivityTab] = useState<'daily' | 'weekly' | 'cumulative'>('daily');
  /* الموقع يعرض المقبض نفسه كاسم افتراضي في هذه الصفحة. */
  const name = account.username.replace('@', '');
  const initials = name.replace(/[^a-zA-Z]/g, '').slice(0, 2).toUpperCase() || 'AS';

  const share = () => {
    void copyText(`${location.origin}/u/${name}`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="relative min-h-0 flex-1 overflow-y-auto" style={{ color: 'var(--c-text)' }}>
      <button type="button" onClick={onOpenSidebar} aria-label="Open sidebar" className="profile-mobile-menu absolute start-4 top-[14px] z-10 grid h-9 w-9 place-items-center rounded-lg hover:bg-white/[0.07]">
        <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden><rect x="2.5" y="3.5" width="15" height="13" rx="3" /><path d="M7 4v12" /></svg>
      </button>
      <div className="absolute end-7 top-[18px] z-10 flex items-center gap-1">
        <button type="button" onClick={onEdit} className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm hover:bg-white/[0.07]" aria-label="Edit profile">
          <Pencil size={16} /> <span className="profile-action-label">Edit</span>
        </button>
        <button type="button" onClick={() => setIsPrivate((v) => !v)} className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm hover:bg-white/[0.07]" aria-pressed={isPrivate}>
          <Lock size={16} /> {isPrivate ? 'Private' : 'Public'}
        </button>
        <button type="button" onClick={share} className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm hover:bg-white/[0.07]" aria-label="Share profile">
          <Upload size={16} /> <span className="profile-action-label">{copied ? 'Copied' : 'Share'}</span>
        </button>
      </div>

      <div className="mx-auto" style={{ width: 660, maxWidth: 'calc(100% - 48px)', paddingBottom: 64 }}>
        <h1 className="sr-only">{name}</h1>
        <div className="flex flex-col items-center" style={{ paddingTop: 83 }}>
          <div
            className="grid place-items-center rounded-full"
            style={{ width: 112, height: 112, background: 'rgb(15, 118, 110)', color: '#ffffff', fontSize: 44, lineHeight: '112px', fontWeight: 400 }}
            aria-hidden="true"
          >
            {initials}
          </div>
          <p style={{ marginTop: 16, fontSize: 24, lineHeight: '30px', fontWeight: 600 }}>{name}</p>
          <p style={{ marginTop: 2, fontSize: 16, lineHeight: '24px', color: 'var(--c-muted)' }}>{account.username}</p>
        </div>

        <div
          className="grid"
          style={{ marginTop: 44, gridTemplateColumns: '1fr 1fr', border: '1px solid var(--c-line)', borderRadius: 16 }}
        >
          {[
            ['0', 'Lifetime tokens'],
            ['0', 'Peak tokens'],
            ['0 days', 'Longest streak'],
            ['0 days', 'Current streak'],
          ].map(([value, label], i) => (
            <div
              key={label}
              className="flex flex-col items-center justify-center"
              style={{
                height: 62,
                borderInlineStart: i % 2 === 1 ? '1px solid var(--c-line)' : undefined,
                borderTop: i > 1 ? '1px solid var(--c-line)' : undefined,
              }}
            >
              <span style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{value}</span>
              <span style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>{label}</span>
            </div>
          ))}
        </div>

        <h2 style={{ marginTop: 39, fontSize: 20, lineHeight: '24px', fontWeight: 600 }}>Showcase</h2>
        <div
          className="flex flex-col items-center justify-center"
          style={{ marginTop: 16, height: 240, borderRadius: 16, background: 'var(--c-raised)' }}
        >
          <BrowserArt />
          <p style={{ marginTop: 12, fontSize: 16, lineHeight: '24px', color: 'var(--c-muted)' }}>Feature sites on your profile</p>
          <button
            type="button"
            onClick={onEdit}
            className="hover:bg-white/[0.07]"
            style={{ marginTop: 10, height: 36, paddingInline: 16, borderRadius: 9999, border: '1px solid var(--c-line)', fontSize: 14, lineHeight: '20px' }}
          >
            Upgrade to edit your showcase
          </button>
        </div>

        <div className="flex items-center justify-between" style={{ marginTop: 56 }}>
          <h2 style={{ fontSize: 20, lineHeight: '24px', fontWeight: 600 }}>Token activity</h2>
          <div className="flex items-center gap-4" style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>
            {(['daily', 'weekly', 'cumulative'] as const).map((t) => (
              <button key={t} type="button" onClick={() => setActivityTab(t)} aria-pressed={activityTab === t}
                style={{ color: activityTab === t ? 'var(--c-text)' : 'var(--c-muted)', borderBottom: activityTab === t ? '1px solid currentColor' : '1px solid transparent', paddingBottom: 2, textTransform: 'capitalize' }}>
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="grid" style={{ marginTop: 6, gridTemplateColumns: 'repeat(53, 1fr)', gap: 4 }} aria-hidden="true">
          {Array.from({ length: 53 * 7 }, (_, i) => {
            const col = i % 53, row = Math.floor(i / 53);
            const opacity = activityTab === 'daily'
              ? ((i * 7) % 11 === 0 ? 0.75 : 0.28)
              : activityTab === 'weekly'
                ? (col % 4 === 0 ? 0.65 : row === 2 ? 0.5 : 0.2)
                : Math.min(0.85, 0.16 + col * 0.022);
            return <span key={`${activityTab}-${i}`} style={{ aspectRatio: '1', borderRadius: 9999, background: 'var(--c-line)', opacity }} />;
          })}
        </div>
        <div className="flex justify-between" style={{ marginTop: 20, fontSize: 12, lineHeight: '16px', color: 'var(--c-muted)' }}>
          {['Dec', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'].map((m) => <span key={m}>{m}</span>)}
        </div>

        <h2 style={{ marginTop: 40, fontSize: 20, lineHeight: '24px', fontWeight: 600 }}>Top plugins</h2>
        <div className="flex items-center justify-center" style={{ marginTop: 16, height: 90, borderRadius: 12, background: 'var(--c-raised)', fontSize: 14, color: 'var(--c-muted)' }}>
          No plugins used yet ·&nbsp;<a href="/settings/plugins" style={{ color: 'var(--c-link)' }}>Browse</a>
        </div>

        <h2 style={{ marginTop: 40, fontSize: 20, lineHeight: '24px', fontWeight: 600 }}>Insights</h2>
        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[['Fast Mode', 'Not used'], ['Most used reasoning', 'Not used'], ['Skills explored', 'None'], ['Total skills used', 'None']].map(([label, value]) => (
            <div key={label} className="flex items-center justify-between" style={{ height: 24, fontSize: 14 }}>
              <span style={{ color: 'var(--c-muted)' }}>{label}</span>
              <span>{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BrowserArt() {
  return (
    <svg width="166" height="82" viewBox="0 0 166 82" fill="none" aria-hidden="true">
      <rect x="12" y="8" width="142" height="66" rx="10" fill="rgba(0,0,0,0.28)" />
      <rect x="4" y="0" width="158" height="76" rx="10" fill="rgba(0,0,0,0.16)" stroke="rgba(255,255,255,0.12)" />
      <rect x="20" y="14" width="52" height="7" rx="3.5" fill="rgba(255,255,255,0.14)" />
      <rect x="20" y="28" width="88" height="34" rx="6" fill="rgba(255,255,255,0.07)" />
      <circle cx="83" cy="45" r="13" fill="#19b8a0" />
      <path d="M74 45h18M83 36c5 6 5 12 0 18M83 36c-5 6-5 12 0 18" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
      <text x="83" y="64" fill="rgba(255,255,255,0.65)" fontSize="7" textAnchor="middle" fontFamily="system-ui">www</text>
    </svg>
  );
}
