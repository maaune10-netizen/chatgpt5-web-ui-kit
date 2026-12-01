import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './Icon';
import { copyText } from '../lib/clipboard';
import type { Store } from './store';
import { PageComposer } from './PageComposer';

/*
 * `/images` — مقيسة من الالتقاط الحيّ (1280×900):
 *   الحاوية 1117 = ٥×217 + ٤×8 · البطاقة 217×272 (4/5) · نصف قطر 16
 *   الرأس 28/600 · التبويبات 36 · الفجوة 8 · شريط الصور أسفلها
 * والصور نفسها منزّلة من الموقع (`public/images/trending`).
 */

type Card = { label: string; file: string };

const TRENDING: Card[] = [
  { label: 'Anime reaction GIF', file: '00.webp' },
  { label: 'Aerial view', file: '01.webp' },
  { label: 'Collector’s tin', file: '02.webp' },
  { label: '’80s flashback', file: '03.webp' },
  { label: 'Caricature', file: '04.webp' },
  { label: 'Sketch', file: '05.webp' },
  { label: 'Stickers', file: '06.webp' },
  { label: 'Photo booth', file: '07.webp' },
  { label: 'Y2K digicam', file: '08.webp' },
  { label: 'Anime', file: '09.webp' },
  { label: '70s portrait', file: '10.webp' },
  { label: 'Impressionist painting', file: '11.webp' },
  { label: 'Pin collection', file: '12.webp' },
  { label: 'Underwater', file: '13.webp' },
  { label: '3D avatar', file: '14.webp' },
  { label: 'Acrylic painting', file: '15.webp' },
  { label: 'Felted miniature', file: '16.webp' },
  { label: 'Tarot card', file: '17.webp' },
  { label: 'Statue', file: '18.webp' },
  { label: 'Claymation world', file: '19.webp' },
];

const TEMPLATES = TRENDING.slice(0, 10);

function Tab({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="transition-colors"
      style={{
        height: 36,
        paddingInline: 16,
        borderRadius: 9999,
        fontSize: 14,
        lineHeight: '20px',
        fontWeight: 500,
        background: active ? 'rgba(255,255,255,0.1)' : 'transparent',
        color: active ? 'var(--c-text)' : 'var(--c-muted)',
      }}
    >
      {label}
    </button>
  );
}

export function Images({ store, onOpenImage }: { store: Store; onOpenImage: (src: string, title: string) => void }) {
  const [tab, setTab] = useState<'trending' | 'templates' | 'mine'>('trending');
  const [prompt, setPrompt] = useState('');
  const cards = useMemo(() => (tab === 'templates' ? TEMPLATES : TRENDING), [tab]);
  const mine = useMemo(
    () => store.state.files.filter((f) => f.kind === 'image' && f.source === 'generated').sort((a, b) => b.createdAt - a.createdAt),
    [store.state.files],
  );
  const [menu, setMenu] = useState<{ id: string; name: string; url: string; x: number; y: number; chatId: string | null } | null>(null);

  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setMenu(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menu]);
  const [copied, setCopied] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => () => abortRef.current?.abort(), []);
  const generate = async (text: string) => {
    const q = text.trim();
    if (!q || busy) return;
    setError('');
    setBusy(true);
    const ac = new AbortController();
    abortRef.current = ac;
    try {
      await store.generateImage(q, ac.signal);
      setTab('mine');
      setPrompt('');
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setError((e as Error).message || 'تعذّر توليد الصورة');
    } finally {
      setBusy(false);
      if (abortRef.current === ac) abortRef.current = null;
    }
  };
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menu]);

  return (
    <div className="h-full overflow-y-auto" style={{ paddingBottom: 96 }}>
      <div className="page-pad" style={{ paddingInline: 22, paddingTop: 28 }}>
        <h1 style={{ fontSize: 28, lineHeight: '36px', fontWeight: 600 }}>Images</h1>
        <div className="flex items-center gap-1" style={{ marginTop: 18 }}>
          <Tab label="Trending" active={tab === 'trending'} onClick={() => setTab('trending')} />
          <Tab label="Templates" active={tab === 'templates'} onClick={() => setTab('templates')} />
          <Tab label="My images" active={tab === 'mine'} onClick={() => setTab('mine')} />
        </div>

        {busy ? (
          <div role="status" className="flex items-center gap-2" style={{ marginTop: 14, fontSize: 14, color: 'var(--c-muted)' }}>
            <span aria-hidden className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
            Creating image…
          </div>
        ) : null}
        {error ? (
          <div role="alert" className="flex items-center gap-3 rounded-xl px-3 py-2" style={{ marginTop: 14, fontSize: 14, background: 'rgba(255,103,100,0.12)', color: 'var(--c-text)' }}>
            <span className="min-w-0 flex-1 truncate">{error}</span>
            <button type="button" className="shrink-0 font-medium hover:underline" onClick={() => void generate(prompt || 'Create an image')}>
              Try again
            </button>
          </div>
        ) : null}
        {tab === 'mine' ? (
          mine.length === 0 ? (
            <div className="flex flex-col items-center justify-center" style={{ minHeight: 420, textAlign: 'center' }}>
              <p style={{ fontSize: 16, lineHeight: '26px', fontWeight: 500 }}>{busy ? 'Creating image…' : 'No images yet'}</p>
              <p style={{ marginTop: 4, fontSize: 14, color: 'var(--c-muted)' }}>{busy ? 'This usually takes a few seconds.' : 'Images you create will appear here.'}</p>
            </div>
          ) : (
            <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 8 }}>
              {mine.map((f) => (
                <div key={f.id} className="group relative" style={{ aspectRatio: '4 / 5', borderRadius: 16, background: 'rgba(255,255,255,0.06)' }}>
                  <button
                    type="button"
                    onClick={() => onOpenImage(f.url, f.name)}
                    aria-label={f.name}
                    className="absolute inset-0 overflow-hidden text-start"
                    style={{ borderRadius: 16 }}
                  >
                    <img src={f.url} alt={f.name} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    <span aria-hidden style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.5), transparent 40%)' }} />
                    <span style={{ position: 'absolute', insetInline: 12, bottom: 12, zIndex: 1, fontSize: 13, lineHeight: '18px', fontWeight: 500, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.name}</span>
                  </button>
                  <button
                    type="button"
                    aria-label={`More actions for ${f.name}`}
                    aria-haspopup="menu"
                    aria-expanded={menu?.id === f.id}
                    onClick={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      const owner = store.state.conversations.find((c) => c.messages.some((m) => m.image === f.url));
                      setCopied('');
                      setMenu({ id: f.id, name: f.name, url: f.url, x: r.right, y: r.top, chatId: owner?.id ?? null });
                    }}
                    className="absolute end-2 top-2 z-[2] grid h-8 w-8 place-items-center rounded-full opacity-100 transition-opacity md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100"
                    style={{ background: 'rgba(0,0,0,0.55)', color: '#fff' }}
                  >
                    <Icon name="overflow" size={16} />
                  </button>
                </div>
              ))}
            </div>
          )
        ) : (
          <div
            style={{
              marginTop: 12,
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
              gap: 8,
            }}
          >
            {cards.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={() => setPrompt(`Create an image: ${c.label}`)}
                aria-label={c.label}
                className="group relative overflow-hidden text-start"
                style={{ aspectRatio: '4 / 5', borderRadius: 16, background: 'rgba(255,255,255,0.06)' }}
              >
                <img src={`/images/trending/${c.file}`} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                <span aria-hidden style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.45), transparent 35%)' }} />
                <span
                  style={{
                    position: 'absolute',
                    insetInline: 12,
                    bottom: 12,
                    zIndex: 1,
                    fontSize: 14,
                    lineHeight: '19px',
                    fontWeight: 500,
                    color: '#fff',
                    textShadow: '0 1px 3px rgba(0,0,0,0.65)',
                  }}
                >
                  {c.label}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
      <PageComposer
        placeholder="Describe a new image"
        value={prompt}
        onChange={setPrompt}
        onSend={(t) => void generate(t)}
        busy={busy}
        onStop={() => abortRef.current?.abort()}
      />
      {menu ? (
        <>
          <div className="fixed inset-0 z-[70]" onClick={() => setMenu(null)} />
          <div
            role="menu"
            className="fixed z-[71] overflow-hidden rounded-xl p-1"
            style={{
              left: Math.max(8, Math.min(menu.x - 180, (typeof window !== 'undefined' ? window.innerWidth : 1280) - 190)),
              top: Math.max(8, Math.min(menu.y, (typeof window !== 'undefined' ? window.innerHeight : 900) - 190)),
              width: 180,
              background: 'var(--c-menu-solid)',
              border: '1px solid var(--c-line)',
              boxShadow: '0 12px 32px rgba(0,0,0,0.45)',
            }}
          >
            {menu.chatId ? (
              <button type="button" role="menuitem" className="flex w-full items-center rounded-lg px-2.5 text-start hover:bg-white/10" style={{ height: 34, fontSize: 14 }} onClick={() => { const id = menu.chatId!; setMenu(null); store.openChat(id); }}>
                Open chat
              </button>
            ) : null}
            {!menu.name.startsWith('f_') ? (
              <button type="button" role="menuitem" className="flex w-full items-center rounded-lg px-2.5 text-start hover:bg-white/10" style={{ height: 34, fontSize: 14 }} onClick={() => { const prompt = menu.name.replace(/\.[^.]+$/, ''); setMenu(null); void generate(prompt); }}>
                Regenerate
              </button>
            ) : null}
            <a href={menu.url} download={menu.name} role="menuitem" className="flex items-center rounded-lg px-2.5 hover:bg-white/10" style={{ height: 34, fontSize: 14 }} onClick={() => setMenu(null)}>Download</a>
            <button type="button" role="menuitem" className="flex w-full items-center rounded-lg px-2.5 text-start hover:bg-white/10" style={{ height: 34, fontSize: 14 }} onClick={() => { void copyText(`${location.origin}${menu.url}`).then((ok) => { if (ok) { setCopied(menu.id); window.setTimeout(() => setCopied(''), 1200); } }); }}>
              {copied === menu.id ? 'Copied' : 'Copy link'}
            </button>
            <button type="button" role="menuitem" className="flex w-full items-center rounded-lg px-2.5 text-start hover:bg-white/10" style={{ height: 34, fontSize: 14, color: 'var(--c-danger)' }} onClick={() => { const id = menu.id; setMenu(null); void store.removeFile(id); }}>
              Delete
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}
