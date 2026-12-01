import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight, Copy, Download } from 'lucide-react';
import { Row, SectionTitle } from './ui';
import PREVIEWS from './colorPreviews';

const pillStyle = {
  display: 'flex', alignItems: 'center', gap: 8, height: 36, paddingInline: 12,
  borderRadius: 9999, background: 'transparent', border: '1px solid rgba(255,255,255,0.15)', fontSize: 14, whiteSpace: 'nowrap',
} as const;

const MODES = [['light', 'Light'], ['system', 'System'], ['dark', 'Dark']] as const;

const PRESETS: [string, string][] = [['ChatGPT', '#0285ff'], ['Classic', '#10a37f'], ['High contrast', '#4d9fff']];
const ACCENTS = [['Default', '#0285ff'], ['Green', '#10a37f'], ['Pink', '#e85b8a'], ['Orange', '#f59e0b'], ['Purple', '#8b5cf6']] as const;
const BACKGROUNDS = ['#000000', '#0d0d0d', '#212121'];
const FOREGROUNDS = ['#EDEDED', '#FFFFFF', '#C5C5C5'];

type Menu = 'preset' | 'accent' | 'background' | 'foreground' | null;

function applyAppearance(a: { accent: string; background: string; foreground: string }) {
  const root = document.documentElement;
  root.style.setProperty('--c-accent', a.accent);
  root.style.setProperty('--c-blue', a.accent);
  if (root.dataset.theme === 'dark') {
    root.style.setProperty('--c-body', a.background);
    root.style.setProperty('--c-text', a.foreground);
  }
}

function SwatchPill({ color, label }: { color: string; label: string }) {
  return (
    <span style={pillStyle}>
      <span style={{ width: 18, height: 18, borderRadius: 9999, background: color, border: '1px solid rgba(255,255,255,0.2)' }} />
      {label}
    </span>
  );
}

export default function Appearance({
  theme = 'dark',
  onTheme,
}: { theme?: 'light' | 'dark' | 'auto'; onTheme?: (t: 'light' | 'dark' | 'auto') => void } = {}) {
  const [mode, setMode] = useState<'light' | 'dark' | 'system'>(theme === 'auto' ? 'system' : theme);
  const [advanced, setAdvanced] = useState(false);
  const [contrast, setContrast] = useState(50);
  const [status, setStatus] = useState('');
  const [menu, setMenu] = useState<Menu>(null);
  const [preset, setPreset] = useState(() => { try { return localStorage.getItem('settings:appearance:preset') || 'ChatGPT'; } catch { return 'ChatGPT'; } });
  const [accent, setAccent] = useState(() => { try { return localStorage.getItem('settings:appearance:accent') || '#0285ff'; } catch { return '#0285ff'; } });
  const [background, setBackground] = useState(() => { try { return localStorage.getItem('settings:appearance:background') || '#000000'; } catch { return '#000000'; } });
  const [foreground, setForeground] = useState(() => { try { return localStorage.getItem('settings:appearance:foreground') || '#EDEDED'; } catch { return '#EDEDED'; } });
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (!e.key || !e.key.startsWith('settings:appearance:')) return;
      try {
        const next = {
          accent: localStorage.getItem('settings:appearance:accent') || accent,
          background: localStorage.getItem('settings:appearance:background') || background,
          foreground: localStorage.getItem('settings:appearance:foreground') || foreground,
        };
        const presetName = localStorage.getItem('settings:appearance:preset');
        if (presetName) setPreset(presetName);
        setAccent(next.accent);
        setBackground(next.background);
        setForeground(next.foreground);
        applyAppearance(next);
      } catch {}
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [accent, background, foreground]);
  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('[data-appearance-menu]')) setMenu(null); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(null); };
    window.addEventListener('mousedown', close);
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('mousedown', close); window.removeEventListener('keydown', onKey); };
  }, [menu]);
  const saveAppearance = (next: { accent: string; background: string; foreground: string }) => {
    try {
      localStorage.setItem('settings:appearance:accent', next.accent);
      localStorage.setItem('settings:appearance:background', next.background);
      localStorage.setItem('settings:appearance:foreground', next.foreground);
    } catch {}
    applyAppearance(next);
  };
  const flash = (t: string) => { setStatus(t); setTimeout(() => setStatus(''), 1500); };

  const choose = (m: 'light' | 'dark' | 'system') => {
    setMode(m);
    onTheme?.(m === 'system' ? 'auto' : m);
  };

  const copyTheme = async () => {
    const themeJson = JSON.stringify({ mode, background: '#000000', foreground: '#EDEDED', accent: '#0285ff' }, null, 2);
    try { await navigator.clipboard.writeText(themeJson); flash('Copied'); }
    catch {
      const ta = document.createElement('textarea');
      ta.value = themeJson; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); flash('Copied'); } catch { flash('Copy failed'); }
      ta.remove();
    }
  };

  const groups: string[][] = [[PREVIEWS[0], PREVIEWS[2]], [PREVIEWS[0], PREVIEWS[1]], [PREVIEWS[1], PREVIEWS[3]]];

  return (
    <div>
      <SectionTitle>Visual style</SectionTitle>

      <Row
        title="Color mode"
        hint="Use light or dark colors, or follow your system setting"
        right={
          <div className="flex items-center" style={{ gap: 16 }}>
            {groups.map((g, i) => (
              <button key={MODES[i][0]} type="button" aria-label={MODES[i][1]} aria-pressed={mode === MODES[i][0]}
                onClick={() => choose(MODES[i][0])}
                style={{ display: 'flex', padding: 0, borderRadius: 8, outline: mode === MODES[i][0] ? '2px solid rgb(2,133,255)' : 'none', outlineOffset: 3 }}>
                {g.map((svg, j) => (
                  <span key={j} style={{ display: 'block', height: 60 }} dangerouslySetInnerHTML={{ __html: svg }} />
                ))}
              </button>
            ))}
          </div>
        }
      />

      <Row
        title="Theme"
        hint="Start with a preset, then adjust its colors and fonts"
        right={
          <div className="flex items-center gap-2">
            <input ref={fileRef} type="file" accept="application/json,.json" aria-label="Import theme file" style={{ display: 'none' }}
              onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; f.text().then((t) => { try { JSON.parse(t); localStorage.setItem('settings:theme', t); flash('Imported'); } catch { flash('Invalid file'); } }); e.target.value = ''; }} />
            <button type="button" aria-label="Import Dark theme" onClick={() => fileRef.current?.click()} style={{ width: 36, height: 36, display: 'grid', placeItems: 'center', color: 'var(--c-muted)' }}><Download size={16} /></button>
            <button type="button" aria-label="Copy Dark theme" onClick={copyTheme} style={{ width: 36, height: 36, display: 'grid', placeItems: 'center', color: 'var(--c-muted)' }}><Copy size={16} /></button>
            <div data-appearance-menu style={{ position: 'relative' }}>
              <button type="button" aria-label="Theme preset" aria-haspopup="menu" aria-expanded={menu === 'preset'} onClick={() => setMenu(menu === 'preset' ? null : 'preset')} style={pillStyle}>
                <span style={{ fontSize: 13, color: 'var(--c-muted)' }}>Aa</span><span>{preset}</span><ChevronDown size={14} />
              </button>
              {menu === 'preset' ? (
                <div role="menu" style={{ position: 'absolute', insetInlineEnd: 0, top: 40, zIndex: 30, background: 'var(--c-raised)', border: '1px solid var(--c-line)', borderRadius: 10, padding: 6, minWidth: 170 }}>
                  {PRESETS.map(([name, color]) => (
                    <button key={name} type="button" role="menuitemradio" aria-checked={preset === name} onClick={() => {
                      setPreset(name); setAccent(color); setMenu(null);
                      const bg = name === 'Classic' ? '#212121' : '#000000';
                      const fg = name === 'High contrast' ? '#FFFFFF' : '#EDEDED';
                      setBackground(bg); setForeground(fg);
                      try { localStorage.setItem('settings:appearance:preset', name); } catch {}
                      saveAppearance({ accent: color, background: bg, foreground: fg });
                    }} style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 6, fontSize: 14 }}>
                      <span style={{ width: 16, height: 16, borderRadius: 9999, background: color }} />
                      <span>{name}</span><span style={{ marginInlineStart: 'auto' }}>{preset === name ? '✓' : ''}</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        }
      />
      {status ? <p aria-live="polite" style={{ fontSize: 12, color: 'var(--c-muted)', textAlign: 'end' }}>{status}</p> : null}

      <Row title="Accent" hint="Set the color for highlights and selected controls"
        right={
          <div data-appearance-menu style={{ position: 'relative' }}>
            <button type="button" aria-label="Accent" aria-haspopup="menu" aria-expanded={menu === 'accent'} onClick={() => setMenu(menu === 'accent' ? null : 'accent')} style={pillStyle}>
              <span style={{ width: 16, height: 16, borderRadius: 9999, background: accent }} />
              {ACCENTS.find(([, c]) => c === accent)?.[0] || 'Default'} <ChevronDown size={14} />
            </button>
            {menu === 'accent' ? (
              <div role="menu" style={{ position: 'absolute', insetInlineEnd: 0, top: 40, zIndex: 30, background: 'var(--c-raised)', border: '1px solid var(--c-line)', borderRadius: 10, padding: 6, minWidth: 160 }}>
                {ACCENTS.map(([name, color]) => (
                  <button key={name} type="button" role="menuitemradio" aria-checked={accent === color} onClick={() => { setAccent(color); setMenu(null); saveAppearance({ accent: color, background, foreground }); }} style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 6, fontSize: 14 }}>
                    <span style={{ width: 16, height: 16, borderRadius: 9999, background: color }} />{name}<span style={{ marginInlineStart: 'auto' }}>{accent === color ? '✓' : ''}</span>
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        } />
      <Row title="Background" hint="Set the color behind app content" right={
        <div data-appearance-menu style={{ position: 'relative' }}>
          <button type="button" aria-label="Background" aria-haspopup="menu" aria-expanded={menu === 'background'} onClick={() => setMenu(menu === 'background' ? null : 'background')} style={{ background: 'none', padding: 0 }}><SwatchPill color={background} label={background} /></button>
          {menu === 'background' ? (
            <div role="menu" style={{ position: 'absolute', insetInlineEnd: 0, top: 40, zIndex: 30, background: 'var(--c-raised)', border: '1px solid var(--c-line)', borderRadius: 10, padding: 6, minWidth: 150 }}>
              {BACKGROUNDS.map((color) => (
                <button key={color} type="button" role="menuitemradio" aria-checked={background === color} onClick={() => { setBackground(color); setMenu(null); saveAppearance({ accent, background: color, foreground }); }} style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 6, fontSize: 14 }}>
                  <span style={{ width: 16, height: 16, borderRadius: 4, background: color, border: '1px solid rgba(255,255,255,0.25)' }} />{color}<span style={{ marginInlineStart: 'auto' }}>{background === color ? '✓' : ''}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      } />
      <Row title="Foreground" hint="Choose the main text color" right={
        <div data-appearance-menu style={{ position: 'relative' }}>
          <button type="button" aria-label="Foreground" aria-haspopup="menu" aria-expanded={menu === 'foreground'} onClick={() => setMenu(menu === 'foreground' ? null : 'foreground')} style={{ background: 'none', padding: 0 }}><SwatchPill color={foreground} label={foreground} /></button>
          {menu === 'foreground' ? (
            <div role="menu" style={{ position: 'absolute', insetInlineEnd: 0, top: 40, zIndex: 30, background: 'var(--c-raised)', border: '1px solid var(--c-line)', borderRadius: 10, padding: 6, minWidth: 150 }}>
              {FOREGROUNDS.map((color) => (
                <button key={color} type="button" role="menuitemradio" aria-checked={foreground === color} onClick={() => { setForeground(color); setMenu(null); saveAppearance({ accent, background, foreground: color }); }} style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 6, fontSize: 14 }}>
                  <span style={{ width: 16, height: 16, borderRadius: 4, background: color, border: '1px solid rgba(255,255,255,0.25)' }} />{color}<span style={{ marginInlineStart: 'auto' }}>{foreground === color ? '✓' : ''}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      } />

      <button type="button" onClick={() => setAdvanced((v) => !v)} aria-expanded={advanced}
        className="flex w-full items-center gap-2 py-4" style={{ borderTop: '1px solid var(--c-line)', fontSize: 16, color: 'var(--c-dim)' }}>
        Advanced {advanced ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
      </button>
      {advanced ? (
        <Row title="Contrast" hint="Adjust the contrast of the interface"
          right={
            <input type="range" min={0} max={100} value={contrast} aria-label="Contrast"
              onChange={(e) => setContrast(Number(e.target.value))} style={{ width: 180, accentColor: 'rgb(2,133,255)' }} />
          }
        />
      ) : null}
    </div>
  );
}
