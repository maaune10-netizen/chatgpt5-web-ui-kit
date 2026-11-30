import { useEffect, useRef, useState } from 'react';
import { Orb } from 'orb-ui';
import type { OrbStyle, OrbThemeName } from 'orb-ui';

/*
 * وضع الصوت — من الالتقاط الحيّ:
 *   شاشة كاملة سوداء داخل المحتوى · الشريط الجانبي يبقى
 *   صندوق سفلي 52 بنصف قطر 26: + · Type · ميكروفون أحمر · إغلاق أزرق
 * ويعرض كرة/مؤشرًا في الوسط. لا نلتقط صوتًا هنا؛ الواجهة والحالات فقط.
 */
export function VoiceMode({ onClose, onSend, onAttach }: { onClose: () => void; onSend: (text: string) => void; onAttach?: (files: File[]) => void }) {
  const [text, setText] = useState('');
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [shared, setShared] = useState(false);
  const [orbTheme, setOrbTheme] = useState<OrbThemeName>(() => { try { return (localStorage.getItem('gpt5.voiceOrb') as OrbThemeName) || 'cloud'; } catch { return 'cloud'; } });
  const [state, setState] = useState<'connecting' | 'listening'>('connecting');
  const inputRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state !== 'listening' || muted) { setVolume(0); return; }
    let stream: MediaStream | null = null;
    let ctx: AudioContext | null = null;
    let raf = 0;
    let alive = true;
    void (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!alive) { stream.getTracks().forEach((t) => t.stop()); return; }
        ctx = new AudioContext();
        const src = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 512;
        src.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          if (!alive) return;
          analyser.getByteTimeDomainData(data);
          let sum = 0;
          for (const v of data) { const d = (v - 128) / 128; sum += d * d; }
          setVolume(Math.min(1, Math.sqrt(sum / data.length) * 4));
          raf = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        if (alive) setMuted(true);
      }
    })();
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      stream?.getTracks().forEach((t) => t.stop());
      void ctx?.close();
    };
  }, [state, muted]);

  useEffect(() => {
    const t = window.setTimeout(() => setState('listening'), 900);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setSettingsOpen(false); onClose(); }
    };
    window.addEventListener('keydown', onKey);
    return () => { window.clearTimeout(t); window.removeEventListener('keydown', onKey); };
  }, [onClose]);

  const submit = () => {
    const t = text.trim();
    if (!t) return;
    onSend(t);
    setText('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[180] flex flex-col" style={{ background: '#000', color: 'var(--c-text)', left: 'var(--gpt5-sidebar-w, 52px)' }}>
      <div className="flex items-center justify-between" style={{ height: 52, paddingInline: 16 }}>
        <p style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>Voice</p>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Share" onClick={async () => { try { await navigator.clipboard.writeText(location.href); } catch {} setShared(true); window.setTimeout(() => setShared(false), 1600); }} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10" style={{ color: 'var(--c-muted)' }}>
            <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden><path d="M10 13V4M6.5 7.5L10 4l3.5 3.5M4 12v4h12v-4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <button type="button" aria-label="Settings" onClick={() => setSettingsOpen((v) => !v)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10" style={{ color: 'var(--c-muted)' }}>
            <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.4} aria-hidden><path d="M3 5h14M6 10h8M8.5 15h3" strokeLinecap="round" /></svg>
          </button>
        </div>
      </div>

      {shared && (
        <div role="status" style={{ position: 'fixed', top: 52, left: '50%', transform: 'translateX(-50%)', background: 'rgb(15,138,60)', color: '#fff', borderRadius: 10, padding: '8px 14px', fontSize: 13 }}>
          Voice link copied
        </div>
      )}
      {settingsOpen && (
        <>
          <div className="fixed inset-0 z-[190]" onClick={() => setSettingsOpen(false)} />
          <div role="menu" className="fixed z-[191] w-52 rounded-xl p-1" style={{ top: 48, right: 16, background: 'var(--c-menu-solid)', boxShadow: '0 12px 32px rgba(0,0,0,0.45)' }}>
            <p style={{ padding: '6px 10px', fontSize: 12, color: 'var(--c-muted)' }}>Orb theme</p>
            {([['cloud', '01 — Cloud Orb'], ['circle', '02 — Circle'], ['bars', '03 — Bars'], ['radial', '04 — Radial']] as const).map(([name, label]) => (
              <button key={name} type="button" role="menuitemradio" aria-checked={orbTheme === name} onClick={() => { setOrbTheme(name); setSettingsOpen(false); try { localStorage.setItem('gpt5.voiceOrb', name); } catch {} }} className="flex w-full items-center rounded-lg px-2.5 text-start hover:bg-white/10" style={{ height: 36, fontSize: 14 }}>
                {label}
                {orbTheme === name ? <span style={{ marginInlineStart: 'auto' }}>✓</span> : null}
              </button>
            ))}
          </div>
        </>
      )}

      <div className="flex min-h-0 flex-1 flex-col items-center justify-center">
        {state === 'connecting' ? (
          <span aria-label="Connecting" className="dictation-spin" style={{ width: 28, height: 28, borderWidth: 3 }} />
        ) : (
          <>
            <Orb
              signal={{ state: muted ? 'idle' : 'listening', inputVolume: volume }}
              state={muted ? 'idle' : 'listening'}
              theme={orbTheme}
              size={220}
              interactive={false}
              aria-label="Voice orb"
              style={{
                '--orb-ui-cloud-appearance-deep-color': '#5c63fb',
                '--orb-ui-cloud-appearance-upper-color': '#7a8ffb',
                '--orb-ui-cloud-appearance-lower-color': '#b8c7f9',
                '--orb-ui-cloud-appearance-highlight-color': '#e3eafa',
              } as OrbStyle}
            />
            <p style={{ marginTop: 24, fontSize: 16, lineHeight: '26px', color: 'var(--c-muted)' }}>{muted ? 'Microphone off' : 'Listening…'}</p>
            {muted && (
              <button type="button" onClick={() => setMuted(false)} className="rounded-full hover:bg-white/10" style={{ marginTop: 10, height: 32, paddingInline: 14, border: '1px solid rgba(255,255,255,0.15)', fontSize: 13 }}>
                Enable microphone
              </button>
            )}
            {muted && !window.isSecureContext && (
              <a href={`https://${location.hostname}:8446${location.pathname}?voice=1`} style={{ marginTop: 8, fontSize: 13, color: 'rgb(99,168,248)', textDecoration: 'underline' }}>
                Open the secure page to enable the microphone
              </a>
            )}
          </>
        )}
      </div>

      <div className="mx-auto w-full" style={{ maxWidth: 768, paddingInline: 16, paddingBottom: 16 }}>
        <div className="flex items-center gap-2" style={{ height: 52, borderRadius: 26, background: 'rgb(27,27,27)', paddingInline: 8 }}>
          <button type="button" aria-label="Add files and more" onClick={() => fileRef.current?.click()} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10">
            <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden><path d="M10 4v12M4 10h12" strokeLinecap="round" /></svg>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => { const files = Array.from(e.target.files || []); if (files.length) { onAttach?.(files); onClose(); } e.target.value = ''; }}
          />
          <input
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            placeholder="Type"
            aria-label="Type"
            className="min-w-0 flex-1 bg-transparent outline-none"
            style={{ fontSize: 16, lineHeight: '26px' }}
          />
          <button type="button" aria-label="Mute microphone" aria-pressed={muted} onClick={() => setMuted((v) => !v)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full" style={{ background: 'rgb(154, 52, 52)', color: '#fff' }}>
            {muted ? (
              <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden><path d="M4 4l12 12" strokeLinecap="round" /></svg>
            ) : (
              <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden><rect x="8" y="3" width="4" height="8" rx="2" /><path d="M5.5 9.5a4.5 4.5 0 009 0M10 14v3" strokeLinecap="round" /></svg>
            )}
          </button>
          <button type="button" aria-label="End voice mode" onClick={onClose} className="grid h-9 w-9 shrink-0 place-items-center rounded-full" style={{ background: 'rgb(44,103,197)', color: '#fff' }}>
            <svg width={16} height={16} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden><path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}
