import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useDismiss } from '../../lib/useDismiss';

export function Toggle({ label, initial = false }: { label: string; initial?: boolean }) {
  const key = 'settings:toggle:' + label;
  const [on, setOn] = useState(() => {
    try { const v = localStorage.getItem(key); return v === null ? initial : v === '1'; } catch { return initial; }
  });
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key) return;
      setOn(e.newValue === '1');
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key]);
  const flip = () => setOn((v) => { const n = !v; try { localStorage.setItem(key, n ? '1' : '0'); } catch {} return n; });
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={flip}
      style={{ width: 32, height: 20, borderRadius: 9999, padding: 2, background: on ? 'rgb(2,133,255)' : 'rgba(255,255,255,0.1)', transition: 'background-color 150ms ease', display: 'flex', alignItems: 'center', justifyContent: on ? 'flex-end' : 'flex-start', flex: 'none' }}>
      <span style={{ width: 16, height: 16, borderRadius: 9999, background: '#fff', display: 'block' }} />
    </button>
  );
}

export function Pill({ children }: { children: ReactNode }) {
  return <span style={{ fontSize: 14, padding: '6px 12px', borderRadius: 9999, background: 'rgba(255,255,255,0.05)', whiteSpace: 'nowrap' }}>{children}</span>;
}

export function Button({ children, primary, onClick }: { children: ReactNode; primary?: boolean; onClick?: () => void }) {
  return <button type="button" onClick={onClick} className="settings-pill" style={{ height: 36, paddingInline: 16, borderRadius: 9999, fontSize: 14,
    background: primary ? 'rgb(237,237,237)' : 'rgba(255,255,255,0.05)', color: primary ? 'rgb(13,13,13)' : 'inherit' }}>{children}</button>;
}

export function Row({ title, hint, right, children }: { title: string; hint?: ReactNode; right?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex items-center gap-4" style={{ borderTop: '1px solid var(--c-line)', paddingBlock: 11.5 }}>
      <div className="min-w-0 flex-1" style={{ display: 'flex', flexDirection: 'column', gap: 2, paddingBlock: 2 }}>
        <p style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>{title}</p>
        {hint ? <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>{hint}</p> : null}
        {children}
      </div>
      {right ? <div className="flex shrink-0 items-center gap-3" style={{ minHeight: 20 }}>{right}</div> : null}
    </div>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500, marginBottom: 18 }}>{children}</h2>;
}

export function Link({ children }: { children: ReactNode }) {
  return <a href="https://help.openai.com/" target="_blank" rel="noopener" style={{ color: 'var(--c-link)', textDecoration: 'underline' }}>{children}</a>;
}

export function SelectPill({ label, initial, options, selected = false, chevron = true }: { label: string; initial: string; options: string[]; selected?: boolean; chevron?: boolean }) {
  const key = 'settings:select:' + label;
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(() => { try { return localStorage.getItem(key) || initial; } catch { return initial; } });
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key) return;
      setValue(e.newValue || initial);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key, initial]);
  const boxRef = useRef<HTMLDivElement>(null);
  useDismiss(open, () => setOpen(false), boxRef);
  return (
    <div ref={boxRef} style={{ position: 'relative' }}>
      <button type="button" aria-haspopup="listbox" aria-expanded={open} aria-label={label}
        onClick={() => setOpen((v) => !v)}
        style={{ height: 36, paddingInline: 14, borderRadius: 9999, background: selected ? 'var(--c-control)' : 'rgba(255,255,255,0.05)', fontSize: 14, whiteSpace: 'nowrap' }}>
        {value}{chevron ? <span style={{ color: 'var(--c-muted)' }}>⌄</span> : null}
      </button>
      {open ? (
        <div role="listbox" aria-label={label} style={{ position: 'absolute', insetInlineEnd: 0, top: 40, zIndex: 20, background: 'var(--c-raised)', border: '1px solid var(--c-line)', borderRadius: 10, padding: 6, minWidth: 160 }}>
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
