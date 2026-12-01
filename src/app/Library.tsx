import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './Icon';
import { C, FONT } from '../lib/tokens';
import type { LibraryItem, Store } from './store';

/** حجم مقروء — لا «3360 بايت» بل «3.3 KB» */
function fmtSize(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '—';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(n < 10240 ? 1 : 0)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`;
  return `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

/*
 * الامتدادات التي نعرض محتواها نصًّا. والاعتماد على `mime` وحده لا يكفي:
 * كثير من الملفّات تُرفع بـ`application/octet-stream` فيضيع نوعها،
 * ويبقى الامتداد هو الدليل.
 */
const TEXT_EXT =
  /\.(txt|text|md|markdown|mdx|json|jsonl|ndjson|csv|tsv|log|yml|yaml|toml|ini|cfg|conf|env|xml|html?|css|scss|less|js|jsx|mjs|cjs|ts|tsx|py|rb|go|rs|java|kt|c|h|cpp|hpp|cs|php|swift|sh|bash|zsh|fish|sql|graphql|gql|diff|patch|srt|vtt)$/i;

const MAX_PREVIEW = 200_000; // حرفًا — أبعد من هذا عرضٌ لا قراءة

type PreviewKind = 'image' | 'text' | 'pdf' | 'audio' | 'video' | 'none';

function previewKind(it: LibraryItem): PreviewKind {
  const mime = (it.mime || '').toLowerCase();
  const name = (it.name || '').toLowerCase();
  if (mime.startsWith('image/')) return 'image';
  if (mime.startsWith('video/')) return 'video';
  if (mime.startsWith('audio/')) return 'audio';
  if (mime === 'application/pdf' || /\.pdf$/i.test(name)) return 'pdf';
  if (mime.startsWith('text/') || mime === 'application/json' || mime === 'application/xml' || TEXT_EXT.test(name)) return 'text';
  return 'none';
}

/**
 * المكتبة — شبكة صور بلا فواصل، كما في تصميم Library.
 * ويظهر الرسم البديل الرمادي حين لا توجد صورة، وهو ما يستعمله التصميم نفسه.
 */
export function Library({
  store,
  onOpenImage,
  onOpenFile,
}: {
  store: Store;
  onOpenImage: (src: string, title: string) => void;
  onOpenFile: (it: LibraryItem) => void;
}) {
  const [tab, setTab] = useState<'suggested' | 'favorites' | 'folders' | 'images' | 'all'>('suggested');
  const [query, setQuery] = useState('');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [filterOpen, setFilterOpen] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [newOpen, setNewOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploadKind, setUploadKind] = useState<'image' | 'file'>('image');
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setFilterOpen(false); setOptionsOpen(false); setNewOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  const { files } = store.state;

  const items = useMemo(() => {
    const base = tab === 'images' ? files.filter((f) => f.kind === 'image') : tab === 'all' ? files : [];
    const q = query.trim().toLowerCase();
    return q ? base.filter((f) => f.name.toLowerCase().includes(q)) : base;
  }, [files, tab, query]);

  const TABS = ['Suggested', 'Favorites', 'Folders', 'Images', 'All'] as const;

  return (
    <div className="h-full overflow-y-auto">
      <div className="page-pad" style={{ paddingInline: '48px 31px', paddingTop: 28 }}>
        <div className="flex items-center justify-between gap-3">
          <h1 style={{ fontSize: 24, lineHeight: '28.8px', fontWeight: 500 }}>Library</h1>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setNewOpen((v) => !v)} className="flex items-center gap-1 rounded-full font-medium" style={{ height: 36, minWidth: 83, paddingInline: 14, background: 'var(--c-text)', color: 'var(--c-body)', fontSize: 14 }}>
              New
              <svg width={14} height={14} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden><path d="M6 8l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button type="button" aria-label="Options" onClick={() => setOptionsOpen((v) => !v)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10" style={{ color: 'var(--c-muted)' }}>
              <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden><path d="M4 6h12M7 10h6M9 14h2M4 16h12" strokeLinecap="round" /><circle cx="14" cy="6" r="2" fill="#000" stroke="currentColor" /></svg>
            </button>
          </div>
        </div>
        <div className="flex items-center" style={{ marginTop: 20, gap: 8 }}>
          <button type="button" aria-label="Filter" onClick={() => setFilterOpen((v) => !v)} className="grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-white/10" style={{ color: 'var(--c-muted)' }}>
            <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden><path d="M3 5h14M6 10h8M8.5 15h3" strokeLinecap="round" /></svg>
          </button>
          <div className="flex shrink-0 items-center" style={{ background: 'rgba(255,255,255,0.06)', borderRadius: 9999, padding: 2 }}>
            {(['grid', 'list'] as const).map((v) => (
              <button key={v} type="button" aria-label={v === 'grid' ? 'Grid view' : 'List view'} onClick={() => setView(v)}
                className="grid h-8 w-9 place-items-center rounded-full" style={{ background: view === v ? 'rgba(255,255,255,0.16)' : 'transparent', color: 'var(--c-text)' }}>
                {v === 'grid'
                  ? <svg width={16} height={16} viewBox="0 0 20 20" fill="currentColor" aria-hidden><rect x="3" y="3" width="6" height="6" rx="1" /><rect x="11" y="3" width="6" height="6" rx="1" /><rect x="3" y="11" width="6" height="6" rx="1" /><rect x="11" y="11" width="6" height="6" rx="1" /></svg>
                  : <svg width={16} height={16} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden><path d="M4 5h12M4 10h12M4 15h12" strokeLinecap="round" /></svg>}
              </button>
            ))}
          </div>
          <label className="relative flex flex-1 items-center" style={{ height: 36, borderRadius: 9999, border: '1px solid rgba(255,255,255,0.15)' }}>
            <svg width={16} height={16} viewBox="0 0 20 20" fill="currentColor" aria-hidden style={{ marginInlineStart: 12, color: 'var(--c-muted)' }}>
              <use href="/home-icons.svg#codex-icon-magnifying-glass-lg-light-16" />
            </svg>
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search library" aria-label="Search library"
              className="bg-transparent outline-none" style={{ flex: 1, paddingInline: '8px 12px', fontSize: 14 }} />
          </label>
        </div>
        <input ref={fileRef} type="file" style={{ display: 'none' }} onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) { await store.uploadFile(f, f.name, uploadKind); setTab(uploadKind === 'image' ? 'images' : 'all'); }
          e.target.value = '';
        }} />
        {filterOpen && (
          <>
            <div className="fixed inset-0 z-[190]" onClick={() => setFilterOpen(false)} />
            <div role="menu" className="fixed z-[191] w-44 rounded-xl p-1" style={{ top: 64, right: 330, background: 'var(--c-menu-solid)', boxShadow: '0 12px 32px rgba(0,0,0,0.45)' }}>
              {(['all', 'images'] as const).map((f) => (
                <button key={f} type="button" role="menuitem" onClick={() => { setTab(f); setFilterOpen(false); }} className="flex w-full items-center rounded-lg px-2.5 capitalize hover:bg-white/10" style={{ height: 36, fontSize: 14 }}>
                  {f === 'all' ? 'All types' : 'Images'}
                </button>
              ))}
            </div>
          </>
        )}
        {newOpen && (
          <>
            <div className="fixed inset-0 z-[190]" onClick={() => setNewOpen(false)} />
            <div role="menu" className="fixed z-[191] w-52 rounded-xl p-1" style={{ top: 64, right: 120, background: 'var(--c-menu-solid)', boxShadow: '0 12px 32px rgba(0,0,0,0.45)' }}>
              {[
                ['New chat', () => store.go('chat')],
                ['Upload image', () => { setUploadKind('image'); fileRef.current?.click(); }],
                ['Upload file', () => { setUploadKind('file'); fileRef.current?.click(); }],
              ].map(([label, run]) => (
                <button key={label as string} type="button" role="menuitem" onClick={() => { setNewOpen(false); (run as () => void)(); }} className="flex w-full items-center rounded-lg px-2.5 text-start hover:bg-white/10" style={{ height: 36, fontSize: 14 }}>{label as string}</button>
              ))}
            </div>
          </>
        )}
        {optionsOpen && (
          <>
            <div className="fixed inset-0 z-[190]" onClick={() => setOptionsOpen(false)} />
            <div role="menu" className="fixed z-[191] w-40 rounded-xl p-1" style={{ top: 64, right: 16, background: 'var(--c-menu-solid)', boxShadow: '0 12px 32px rgba(0,0,0,0.45)' }}>
              {(['grid', 'list'] as const).map((v) => (
                <button key={v} type="button" role="menuitem" onClick={() => { setView(v); setOptionsOpen(false); }} className="flex w-full items-center rounded-lg px-2.5 capitalize hover:bg-white/10" style={{ height: 36, fontSize: 14 }}>{v} view</button>
              ))}
            </div>
          </>
        )}

        <div className="flex items-center gap-1" style={{ marginTop: 22 }}>
          {TABS.map((t) => {
            const key = t.toLowerCase() as typeof tab;
            return (
              <button key={t} type="button" onClick={() => setTab(key)}
                className="transition-colors"
                style={{ height: 36, paddingInline: 16, borderRadius: 9999, fontSize: 14, lineHeight: '20px', fontWeight: 500, background: tab === key ? 'rgba(255,255,255,0.1)' : 'transparent', color: tab === key ? 'var(--c-text)' : 'var(--c-muted)' }}>
                {t}
              </button>
            );
          })}
        </div>

        {!store.state.ready ? (
          <div aria-busy="true" aria-label="Loading library" className="grid" style={{ marginTop: 20, gridTemplateColumns: 'repeat(auto-fill, minmax(188px, 1fr))', gap: 26 }}>
            {[232, 250, 308, 300, 232, 190, 280, 210, 250].map((h, i) => (
              <div key={i} style={{ height: h, borderRadius: 12, background: 'rgb(27,27,27)' }} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center" style={{ marginTop: 380 }}>
            {tab === 'favorites' ? (
              <p style={{ fontSize: 16, lineHeight: '26px', color: 'var(--c-muted)' }}>No favorites yet</p>
            ) : tab === 'folders' ? (
              <>
                <p style={{ fontSize: 16, lineHeight: '26px', fontWeight: 500 }}>No folders yet</p>
                <p style={{ marginTop: 4, fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>Group images and files into folders.</p>
              </>
            ) : tab === 'images' ? (
              <>
                <p style={{ fontSize: 18, lineHeight: '26px', fontWeight: 500 }}>No images yet</p>
                <p style={{ marginTop: 4, fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>Create an image with ChatGPT.</p>
                <button type="button" onClick={() => { window.dispatchEvent(new CustomEvent('gpt5:draft', { detail: 'Create an image of ' })); }} className="rounded-full" style={{ marginTop: 24, height: 36, paddingInline: 16, background: 'var(--c-text)', color: 'var(--c-body)', fontSize: 14, fontWeight: 500 }}>
                  Create image
                </button>
              </>
            ) : (
              <>
                <svg width={24} height={24} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.5" fill="none" />
                  <circle cx="12" cy="12" r="3" fill="currentColor" />
                </svg>
                <p style={{ marginTop: 16, fontSize: 18, lineHeight: '26px', fontWeight: 500 }}>Create something new</p>
                <p style={{ marginTop: 4, fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>Things you make with ChatGPT, like images and documents, will appear here</p>
                <button type="button" onClick={() => store.go('chat')} className="flex items-center gap-1 rounded-full" style={{ marginTop: 24, height: 36, paddingInline: 16, background: 'var(--c-text)', color: 'var(--c-body)', fontSize: 14, fontWeight: 500 }}>
                  Start creating
                  <svg width={14} height={14} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden><path d="M6 8l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </button>
              </>
            )}
          </div>
        ) : view === 'grid' ? (
          <div className="grid" style={{ marginTop: 20, gridTemplateColumns: 'repeat(auto-fill, minmax(188px, 1fr))', gap: 26 }}>
            {items.map((it) => it.kind === 'image' ? (
              <button key={it.id} type="button" onClick={() => onOpenImage(it.url, it.name)} className="group relative overflow-hidden" style={{ aspectRatio: '1 / 1', borderRadius: 12, background: 'var(--c-pill)' }} title={it.name}>
                <img src={it.url} alt={it.name} className="h-full w-full object-cover" />
              </button>
            ) : (
              <button key={it.id} type="button" onClick={() => onOpenFile(it)} className="flex flex-col items-start justify-between p-3 text-start" style={{ aspectRatio: '1 / 1', borderRadius: 12, background: C.raised, border: '1px solid var(--c-line)' }} title={it.name}>
                <Icon name="document" size={20} />
                <span className="w-full truncate" style={{ fontSize: 13 }}>{it.name}</span>
              </button>
            ))}
          </div>
        ) : (
          <div style={{ marginTop: 20 }}>
            {items.map((it) => (
              <button key={it.id} type="button" onClick={() => (it.kind === 'image' ? onOpenImage(it.url, it.name) : onOpenFile(it))}
                className="flex w-full items-center gap-3 px-2 text-start hover:bg-white/5" style={{ height: 56, borderBottom: '1px solid var(--c-line)' }}>
                <Icon name={it.kind === 'image' ? 'images' : 'document'} size={20} />
                <span className="min-w-0 flex-1 truncate" style={{ fontSize: 14 }}>{it.name}</span>
                <span style={{ fontSize: 12, color: 'var(--c-muted)' }}>{fmtSize(it.size)}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/** عارض الصور — خلفية سوداء، وإغلاق بالنقر خارجها أو Esc */
export function ImageViewer({ src, title, onClose }: { src: string; title: string; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[150] flex flex-col bg-black/95" onClick={onClose}>
      <div className="flex items-center justify-between px-4 py-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2">
          <button type="button" onClick={onClose} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10" aria-label="Close">
            <Icon name="close" size={20} />
          </button>
          <span style={{ fontSize: 14 }}>{title}</span>
        </div>
        <a href={src} download className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10" aria-label="Download">
          <Icon name="download" size={20} />
        </a>
      </div>
      <div className="grid min-h-0 flex-1 place-items-center p-4">
        <img src={src} alt={title} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} onClick={(e) => e.stopPropagation()} />
      </div>
    </div>
  );
}

/**
 * عارض الملفّات — لأنّ المكتبة كانت تعرض الاسم عند المرور فقط، والنقر
 * لا يفعل شيئًا لغير الصور. فملفٌّ لا يُفتح ليس ملفًّا محفوظًا، بل أيقونة.
 *
 * ونعرض ما يستطيع المتصفّح عرضه أصلًا: نصّ، صورة، PDF، صوت، فيديو.
 * وما لا يُعرض يُشرح سببه مع زرّ تنزيل — لا مربّع فارغ.
 */
export function FileViewer({ item, onClose }: { item: LibraryItem; onClose: () => void }) {
  const kind = previewKind(item);
  const [text, setText] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  /* النصّ يُجلب من الخادم — لا من الذاكرة، فالمكتبة تبقى بعد إغلاق المتصفح */
  useEffect(() => {
    if (kind !== 'text') return;
    let alive = true;
    fetch(item.url)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((t) => {
        if (alive) setText(t);
      })
      .catch((e) => {
        if (alive) setErr((e as Error).message);
      });
    return () => {
      alive = false;
    };
  }, [item.url, kind]);

  const truncated = text !== null && text.length > MAX_PREVIEW;

  const copy = () => {
    if (text == null) return;
    void navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    });
  };

  return (
    <div className="fixed inset-0 z-[160] flex flex-col" style={{ background: 'rgba(0,0,0,0.72)' }} onClick={onClose}>
      <div
        className="mx-auto my-6 flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-2xl"
        style={{ maxWidth: 900, background: 'var(--c-modal)', border: '1px solid var(--c-line)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 px-3 py-2.5" style={{ borderBottom: '1px solid var(--c-line)' }}>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-lg hover:bg-white/10"
            aria-label="Close"
          >
            <Icon name="close" size={18} />
          </button>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{ background: 'var(--c-active)' }}>
            <Icon name="document" size={16} />
          </span>
          <span className="min-w-0 flex-1">
            <span dir="auto" className="block truncate" style={{ fontSize: 14 }}>
              {item.name}
            </span>
            <span className="block truncate" style={{ fontSize: 11, color: C.muted }}>
              {fmtSize(item.size)}
              {item.mime ? ` · ${item.mime}` : ''}
            </span>
          </span>
          {kind === 'text' && (
            <button
              type="button"
              onClick={copy}
              disabled={text == null}
              className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10 disabled:opacity-40"
              aria-label="Copy"
              title={copied ? 'Copied' : 'Copy'}
            >
              <Icon name={copied ? 'check' : 'copy'} size={18} />
            </button>
          )}
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10"
            aria-label="Open in new tab"
            title="Open in new tab"
          >
            <Icon name="linkExternal" size={18} />
          </a>
          <a
            href={item.url}
            download={item.name}
            className="grid h-9 w-9 place-items-center rounded-lg hover:bg-white/10"
            aria-label="Download"
            title="Download"
          >
            <Icon name="download" size={18} />
          </a>
        </div>

        <div className="min-h-0 flex-1 overflow-auto" style={{ background: 'var(--c-modal-2)' }}>
          {kind === 'image' && (
            <div className="grid h-full place-items-center p-4">
              <img src={item.url} alt={item.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
            </div>
          )}

          {kind === 'pdf' && <iframe title={item.name} src={item.url} className="h-full w-full" style={{ border: 0 }} />}

          {kind === 'audio' && (
            <div className="grid h-full place-items-center p-6">
              <audio controls src={item.url} className="w-full" style={{ maxWidth: 480 }} />
            </div>
          )}

          {kind === 'video' && (
            <div className="grid h-full place-items-center p-4">
              <video controls src={item.url} style={{ maxWidth: '100%', maxHeight: '100%' }} />
            </div>
          )}

          {kind === 'text' &&
            (err ? (
              <div className="grid h-full place-items-center p-6 text-center">
                <div>
                  <p style={{ fontSize: 14 }}>Could not read this file</p>
                  <p className="mt-1" style={{ fontSize: 12, color: C.muted }}>
                    {err}
                  </p>
                </div>
              </div>
            ) : text == null ? (
              <div className="grid h-full place-items-center p-6" style={{ fontSize: 13, color: C.muted }}>
                Loading…
              </div>
            ) : (
              <pre
                dir="auto"
                className="m-0 p-4"
                style={{
                  fontSize: 13,
                  lineHeight: '20px',
                  fontFamily: FONT.mono,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  color: C.text,
                }}
              >
                {truncated ? text.slice(0, MAX_PREVIEW) : text}
                {truncated && (
                  <span style={{ color: C.muted }}>
                    {'\n\n'}… showing the first {MAX_PREVIEW.toLocaleString()} of {text.length.toLocaleString()} characters. Download the file for the
                    rest.
                  </span>
                )}
              </pre>
            ))}

          {kind === 'none' && (
            <div className="grid h-full place-items-center p-6 text-center">
              <div className="max-w-sm">
                <Icon name="document" size={40} />
                <p className="mt-3" style={{ fontSize: 15 }}>
                  No preview for this file type
                </p>
                <p className="mt-1" style={{ fontSize: 13, color: C.muted }}>
                  {item.mime || 'Unknown type'} · {fmtSize(item.size)}. Download it to open on your device.
                </p>
                <a
                  href={item.url}
                  download={item.name}
                  className="mt-4 inline-flex items-center gap-2 rounded-full px-4 py-2"
                  style={{ background: 'var(--c-active)', fontSize: 13 }}
                >
                  <Icon name="download" size={16} />
                  Download
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** صفحة المشروع — رأس + محادثات + ملفات */
export function ProjectPage({ store, projectId, onOpenChat }: { store: Store; projectId: string; onOpenChat: (id: string) => void }) {
  const project = store.state.projects.find((p) => p.id === projectId);
  const chats = store.state.conversations.filter((c) => c.projectId === projectId);
  const projectFiles = Array.from(
    new Map(chats.flatMap((c) => c.messages.flatMap((m) => m.files || [])).map((f) => [f.id, f])).values(),
  );
  const [name, setName] = useState(project?.name ?? '');
  useEffect(() => setName(project?.name ?? ''), [project?.id, project?.name]);
  const [instructions, setInstructions] = useState(project?.instructions ?? '');
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    setInstructions(project?.instructions ?? '');
    setSaved(false);
  }, [project?.id, project?.instructions]);
  const instructionsDirty = instructions !== (project?.instructions ?? '');
  let meta: { icon?: string; color?: string } = {};
  try { meta = JSON.parse(localStorage.getItem('gpt5.projectMeta') || '{}')[projectId] || {}; } catch {}

  if (!project) {
    return (
      <div className="grid h-full place-items-center" style={{ color: C.muted }}>
        Project not found
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto px-10 py-8">
      <div className="mx-auto" style={{ maxWidth: 768 }}>
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-xl" style={{ background: meta.color || C.raised, color: meta.color ? '#fff' : undefined }}>
            <Icon name={meta.icon || 'folder'} size={22} />
          </span>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => store.renameProject(project.id, name || 'Untitled project')}
            className="flex-1 bg-transparent outline-none"
            style={{ fontSize: 26, fontWeight: 600 }}
          />
          <button
            type="button"
            onClick={() => {
              void store.newChat(project.id).then(onOpenChat);
            }}
            className="rounded-full px-4 py-2 text-sm font-medium"
            style={{ background: 'var(--c-text)', color: 'var(--c-body)' }}
          >
            New chat
          </button>
        </div>

        <h3 className="mt-8 mb-2" style={{ fontSize: 13, color: C.dim }}>
          PROJECT INSTRUCTIONS
        </h3>
        <textarea
          value={instructions}
          onChange={(e) => { setInstructions(e.target.value); setSaved(false); }}
          placeholder="What should ChatGPT know about this project?"
          aria-label="Project instructions"
          style={{ width: '100%', minHeight: 96, resize: 'vertical', borderRadius: 12, background: C.raised, border: `1px solid ${C.line}`, padding: 12, fontSize: 14, lineHeight: '20px', outline: 'none' }}
        />
        <div className="flex items-center justify-between gap-3" style={{ marginTop: 8 }}>
          <p style={{ fontSize: 12, lineHeight: '16px', color: C.muted }}>These instructions apply to every chat in this project.</p>
          <button
            type="button"
            disabled={!instructionsDirty}
            onClick={() => {
              void store.saveProjectInstructions(project.id, instructions.trim()).then(() => { setSaved(true); setInstructions(instructions.trim()); });
            }}
            className="shrink-0 rounded-full px-4 disabled:cursor-not-allowed disabled:opacity-40"
            style={{ height: 34, background: 'var(--c-text)', color: 'var(--c-body)', fontSize: 14, fontWeight: 500 }}
          >
            {saved ? 'Saved' : 'Save'}
          </button>
        </div>

        <h3 className="mt-8 mb-2" style={{ fontSize: 13, color: C.dim }}>
          CHATS · {chats.length}
        </h3>
        <div className="space-y-1">
          {chats.length === 0 ? (
            <p style={{ fontSize: 14, color: C.muted }}>No chats in this project yet.</p>
          ) : (
            chats.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onOpenChat(c.id)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-start hover:bg-white/[0.06]"
              >
                <Icon name="chatBubble" size={18} />
                <span className="flex-1 truncate" style={{ fontSize: 15 }}>
                  {c.title}
                </span>
                <span style={{ fontSize: 12, color: C.dim }}>{new Date(c.updatedAt).toLocaleDateString()}</span>
              </button>
            ))
          )}
        </div>

        <h3 className="mt-8 mb-2" style={{ fontSize: 13, color: C.dim }}>
          FILES
        </h3>
        {projectFiles.length === 0 ? (
          <p style={{ fontSize: 14, color: C.muted }}>Files you add in a project chat show up here.</p>
        ) : (
          <div className="space-y-1">
            {projectFiles.map((f) => (
              <a
                key={f.id}
                href={f.url}
                download={f.name}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-white/[0.06]"
                style={{ color: C.text }}
              >
                <Icon name="document" size={18} style={{ color: C.muted }} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate" style={{ fontSize: 14 }}>{f.name}</span>
                  <span className="block" style={{ fontSize: 12, color: C.muted }}>{f.size < 1024 ? `${f.size} B` : `${(f.size / 1024).toFixed(f.size < 10240 ? 1 : 0)} KB`}</span>
                </span>
              </a>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => store.deleteProject(project.id)}
          className="mt-10 rounded-full px-4 py-2 text-sm"
          style={{ background: 'color-mix(in srgb, var(--c-danger) 14%, transparent)', color: 'var(--c-danger)' }}
        >
          Delete project
        </button>
      </div>
    </div>
  );
}
