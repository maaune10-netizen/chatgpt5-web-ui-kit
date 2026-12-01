import { useEffect, useRef, useState } from 'react';
import { useDismiss } from '../../lib/useDismiss';
import { ChevronDown, Search } from 'lucide-react';
import { Row, SectionTitle, SelectPill, Toggle } from './ui';

export default function CodeReview() {
  const [provider, setProvider] = useState(() => { try { return localStorage.getItem('settings:gitProvider') || 'GitHub'; } catch { return 'GitHub'; } });
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const providerRef = useRef<HTMLDivElement>(null);
  useDismiss(open, () => setOpen(false), providerRef);
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'settings:gitProvider') setProvider(e.newValue || 'GitHub');
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  const pick = (v: string) => { setProvider(v); setOpen(false); try { localStorage.setItem('settings:gitProvider', v); } catch {} };
  return (
    <section>
      <div className="flex items-center justify-between gap-4">
        <SectionTitle>Repositories</SectionTitle>
        <div ref={providerRef} style={{ position: 'relative', flex: 'none' }}>
          <button type="button" aria-label="Git provider" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}
            style={{ height: 36, paddingInline: 16, borderRadius: 9999, background: 'var(--c-control)', fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
            {provider} <ChevronDown size={14} />
          </button>
          {open ? (
            <div role="menu" style={{ position: 'absolute', insetInlineEnd: 0, top: 40, zIndex: 20, background: 'var(--c-raised)', border: '1px solid var(--c-line)', borderRadius: 10, padding: 6, minWidth: 160 }}>
              {['GitHub', 'GitLab'].map((p) => (
                <button key={p} type="button" role="menuitemradio" aria-checked={provider === p} onClick={() => pick(p)}
                  style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 6, fontSize: 14 }}>
                  <span aria-hidden style={{ width: 14 }}>{provider === p ? '✓' : ''}</span>{p}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
      <p style={{ marginTop: 8, fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>Choose a repository to configure its automatic reviews</p>
      <label className="relative block" style={{ marginTop: 12 }}>
        <span className="pointer-events-none absolute inset-y-0 start-3 grid place-items-center" style={{ color: 'var(--c-muted)' }}><Search size={18} /></span>
        <input type="search" placeholder="Search repositories" aria-label="Search repositories" value={query} onChange={(e) => setQuery(e.target.value)}
          style={{ width: '100%', height: 40, borderRadius: 20, border: '1px solid var(--c-line)', background: 'transparent', color: 'var(--c-text)', fontSize: 14, paddingInlineStart: 40, paddingInlineEnd: 16 }} />
      </label>
      <p style={{ marginTop: 20, textAlign: 'center', fontSize: 14, lineHeight: '20px' }}>{query.trim() ? `No repositories match “${query.trim()}”` : `Connect a ${provider} account to configure repository reviews`}</p>

      <div style={{ marginTop: 36 }}>
        <SectionTitle>Personal preferences</SectionTitle>
      </div>
      <div style={{ marginTop: 8 }}>
        <Row title="Automatic review"
          hint="If a repository’s review setting differs from your personal preference, the repository setting takes priority"
          right={<Toggle label="Automatic review" initial={false} />} />
        <Row title="Review trigger" hint="Choose when ChatGPT should review your pull requests"
          right={<SelectPill label="Review trigger" initial="On PR open" options={["On PR open", "On every push", "Smart detect (Experimental)"]} selected />} />
        <Row title="Exhaustive code review" hint="Keep looking for findings until ChatGPT stops finding new issues"
          right={<Toggle label="Exhaustive code review" initial={false} />} />
      </div>
    </section>
  );
}
