import { useEffect, useMemo, useState } from 'react';
import { Modal, ModalButton } from './settings/Modal';

/*
 * `/scheduled` — مقيسة من الالتقاط الحيّ:
 *   العنوان 24/500 · بحث 238×36 · زر Add 80×36 أبيض
 *   الشبكة عمودان 356×61 · فجوة 22 · حدّ متقطّع · نصف قطر 12
 *   العنوان الفرعي 18/26 · الشرح 14/20 · أيقونة الإيموجي 20
 */

type Task = { emoji: string; title: string; body: string; tz?: string; notify?: boolean };

const PRESETS: Task[] = [
  { emoji: '💎', title: 'News updates', body: 'Send me a daily roundup of news on topics I care about.' },
  { emoji: '💼', title: 'Find a job', body: 'Send me new job matches every Monday and Thursday.' },
  { emoji: '🎟️', title: 'Find concerts', body: 'Check weekly for new concerts that match my taste.' },
  { emoji: '🏢', title: 'Track company news', body: 'Check daily and flag key news about my company.' },
  { emoji: '📦', title: 'Track packages', body: 'Check my inbox daily for delivery updates, return deadlines, and renewals.' },
  { emoji: '👕', title: 'Outfit ideas', body: "Pick an outfit from my clothes for each day's weather." },
  { emoji: '🧪', title: 'Track free trials', body: 'Give me two days to decide whether to keep a service before my trial ends.' },
  { emoji: '🔔', title: 'Follow a topic', body: 'Alert me to big changes in a subject I care about.' },
  { emoji: '💰', title: 'Find discounts', body: 'Find me coupons from my favorite stores each week.' },
  { emoji: '🔖', title: 'Price alerts', body: 'Check prices daily and alert me when my item costs less.' },
];

export function Scheduled() {
  const [query, setQuery] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [custom, setCustom] = useState<Task[]>(() => { try { const raw = localStorage.getItem('gpt5.scheduled.tasks'); return raw ? (JSON.parse(raw) as Task[]) : []; } catch { return []; } });
  const [draft, setDraft] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [freq, setFreq] = useState<'all' | 'daily' | 'weekly'>('all');
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [notifyOn, setNotifyOn] = useState(true);
  const [tz, setTz] = useState(() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch { return 'UTC'; } });
  useEffect(() => {
    try { localStorage.setItem('gpt5.scheduled.tasks', JSON.stringify(custom)); } catch {}
  }, [custom]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setFilterOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const list = useMemo(() => {
    const all = [...custom, ...PRESETS];
    const q = query.trim().toLowerCase();
    let out = q ? all.filter((t) => (t.title + ' ' + t.body).toLowerCase().includes(q)) : all;
    if (freq !== 'all') out = out.filter((t) => t.body.toLowerCase().includes(freq));
    return out;
  }, [custom, query, freq]);

  const create = () => {
    const text = draft.trim();
    if (!text) return;
    setCustom((c) => [{ emoji: '🗓️', title: text.slice(0, 24), body: text, tz, notify: notifyOn }, ...c]);
    setDraft('');
    setAddOpen(false);
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="page-pad" style={{ paddingInline: '21px 29px', paddingTop: 28 }}>
        <div className="flex items-center justify-between gap-3">
          <h1 style={{ fontSize: 24, lineHeight: '36px', fontWeight: 500 }}>Scheduled</h1>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="flex items-center justify-center gap-1 rounded-full font-medium"
            style={{ height: 36, minWidth: 83, paddingInline: 16, background: 'var(--c-text)', color: 'var(--c-body)', fontSize: 14 }}
          >
            <span aria-hidden style={{ fontSize: 18, lineHeight: 1 }}>+</span>
            Add
          </button>
        </div>
        <div className="flex items-center" style={{ marginTop: 20, gap: 16 }}>
          <button type="button" aria-label="Filter" onClick={() => setFilterOpen((v) => !v)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-white/10" style={{ color: 'var(--c-muted)' }}>
            <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden><path d="M3 5h14M6 10h8M8.5 15h3" strokeLinecap="round" /></svg>
          </button>
          <label className="relative flex flex-1 items-center" style={{ height: 36, borderRadius: 9999, border: '1px solid rgba(255,255,255,0.15)' }}>
            <svg width={16} height={16} viewBox="0 0 20 20" fill="currentColor" aria-hidden style={{ marginInlineStart: 12, color: 'var(--c-muted)' }}>
              <use href="/home-icons.svg#codex-icon-magnifying-glass-lg-light-16" />
            </svg>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search"
              aria-label="Search scheduled tasks"
              className="bg-transparent outline-none"
              style={{ flex: 1, paddingInline: '8px 12px', fontSize: 14 }}
            />
          </label>
        </div>
        {filterOpen && (
          <>
            <div className="fixed inset-0 z-[190]" onClick={() => setFilterOpen(false)} />
            <div role="menu" className="fixed z-[191] w-44 rounded-xl p-1" style={{ top: 120, right: 220, background: 'var(--c-menu-solid)', boxShadow: '0 12px 32px rgba(0,0,0,0.45)' }}>
              {(['all', 'daily', 'weekly'] as const).map((f) => (
                <button key={f} type="button" role="menuitem" onClick={() => { setFreq(f); setFilterOpen(false); }} className="flex w-full items-center rounded-lg px-2.5 capitalize hover:bg-white/10" style={{ height: 36, fontSize: 14 }}>
                  {f}
                  {freq === f ? <span style={{ marginInlineStart: 'auto' }}>✓</span> : null}
                </button>
              ))}
            </div>
          </>
        )}

        {!query && custom.length === 0 && (
          <div className="flex flex-col items-center" style={{ marginTop: 40 }}>
            <svg width={48} height={48} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden style={{ color: 'var(--c-text)' }}>
              <rect x="9" y="11" width="30" height="29" rx="7" />
              <path d="M15 7v7M33 7v7M15 25l5 5 9-10" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <p style={{ marginTop: 16, fontSize: 18, lineHeight: '26px' }}>Schedule a task</p>
            <p style={{ marginTop: 4, fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>ChatGPT can take care of ongoing tasks so you don’t have to.</p>
          </div>
        )}

        <div
          style={{
            marginTop: 40,
            maxWidth: 650,
            marginInlineStart: 11,
            marginInlineEnd: 0,
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: 17,
          }}
        >
          {list.map((t) => {
            const own = custom.some((c) => c.title === t.title && c.body === t.body);
            return (
            <div key={t.title + t.body} className="group relative">
              <button
                type="button"
                onClick={() => { setDraft(t.body); setAddOpen(true); }}
                className="w-full text-start transition-colors hover:bg-white/[0.03]"
                style={{ minHeight: 153, border: '1px dashed rgba(255,255,255,0.15)', borderRadius: 24, padding: 20, display: 'flex', gap: 12 }}
              >
                <span aria-hidden style={{ fontSize: 20, lineHeight: '24px', flex: 'none' }}>{t.emoji}</span>
                <span className="min-w-0">
                  <span style={{ display: 'block', fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{t.title}</span>
                  <span style={{ display: 'block', fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>{t.body}</span>
                </span>
              </button>
              {own && (
                <button
                  type="button"
                  aria-label={`Delete ${t.title}`}
                  onClick={() => setCustom((c) => c.filter((x) => !(x.title === t.title && x.body === t.body)))}
                  className="absolute end-2 top-2 grid h-7 w-7 place-items-center rounded-full opacity-0 transition-opacity hover:bg-white/10 group-hover:opacity-100 focus:opacity-100"
                  style={{ color: 'var(--c-muted)', fontSize: 18, lineHeight: 1 }}
                >
                  ×
                </button>
              )}
            </div>
            );
          })}
        </div>
      </div>

      {addOpen && (
        <Modal title="Schedule a task" width={680} height={518} onClose={() => setAddOpen(false)}
          footer={<><ModalButton onClick={() => setAddOpen(false)}>Cancel</ModalButton><ModalButton primary onClick={create}>Create</ModalButton></>}>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="What should ChatGPT do?"
            aria-label="Task prompt"
            style={{ width: '100%', minHeight: 120, borderRadius: 16, background: 'rgb(48,48,48)', padding: 12, fontSize: 14, lineHeight: '20px', outline: 'none', resize: 'vertical' }}
          />
          <p style={{ marginTop: 18, fontSize: 14, fontWeight: 500 }}>Repeat task</p>
          {[['Repeat', 'Daily'], ['Time', '9:00 AM'], ['End repeat', 'Never']].map(([label, value]) => (
            <div key={label} className="flex items-center justify-between" style={{ height: 44, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <span style={{ fontSize: 14, color: 'var(--c-muted)' }}>{label}</span>
              <span style={{ fontSize: 14 }}>{value} ›</span>
            </div>
          ))}
          <button
            type="button"
            onClick={() => setAdvancedOpen((v) => !v)}
            aria-expanded={advancedOpen}
            className="mt-3 flex items-center gap-1"
            style={{ fontSize: 14, color: 'var(--c-blue)' }}
          >
            Advanced
            <span aria-hidden style={{ display: 'inline-block', transform: advancedOpen ? 'rotate(90deg)' : 'none' }}>›</span>
          </button>
          {advancedOpen && (
            <div style={{ marginTop: 8, padding: 12, borderRadius: 12, background: 'rgba(255,255,255,0.05)', fontSize: 13, lineHeight: '20px' }}>
              <label className="flex items-center justify-between gap-4">
                <span style={{ color: 'var(--c-muted)' }}>Time zone</span>
                <select value={tz} onChange={(e) => setTz(e.target.value)} aria-label="Time zone" style={{ maxWidth: 240, height: 28, borderRadius: 6, background: 'rgb(48,48,48)', color: 'var(--c-text)', fontSize: 13, paddingInline: 6 }}>
                  {Array.from(new Set([tz, 'UTC', 'Asia/Riyadh', 'Europe/London', 'America/New_York'])).map((z) => <option key={z} value={z}>{z}</option>)}
                </select>
              </label>
              <label className="flex items-center justify-between gap-4" style={{ marginTop: 6 }}>
                <span style={{ color: 'var(--c-muted)' }}>Notifications</span>
                <input type="checkbox" checked={notifyOn} onChange={(e) => setNotifyOn(e.target.checked)} aria-label="Task notifications" />
              </label>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
