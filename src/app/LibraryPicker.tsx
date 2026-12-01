import { useEffect, useMemo, useState } from 'react';
import { Icon } from './Icon';
import type { LibraryItem } from './store';

/*
 * منتقي «Add from library».
 * الشكل الحيّ لم يُلتقط؛ الوظيفة هي المطلوبة: اختيار ملف موجود وإرفاقه.
 */
export function LibraryPicker({
  items,
  onClose,
  onPick,
}: {
  items: LibraryItem[];
  onClose: () => void;
  onPick: (item: LibraryItem) => void;
}) {
  const [q, setQ] = useState('');
  const hits = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items
      .filter((f) => !needle || f.name.toLowerCase().includes(needle))
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [items, q]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[200] grid place-items-center" style={{ background: 'rgba(0,0,0,0.55)' }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label="Add from library" className="flex w-[min(680px,92vw)] flex-col overflow-hidden rounded-2xl" style={{ height: 520, background: 'var(--c-raised)', border: '1px solid var(--c-line)', boxShadow: '0 10px 40px rgba(0,0,0,0.55)' }}>
        <div className="flex items-center gap-3 px-4" style={{ height: 56 }}>
          <p className="flex-1" style={{ fontSize: 16, fontWeight: 600 }}>Add from library</p>
          <button type="button" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10" aria-label="Close library picker">×</button>
        </div>
        <div className="px-4 pb-3">
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search files"
            aria-label="Search library"
            className="w-full rounded-full bg-transparent outline-none"
            style={{ height: 36, paddingInline: 14, fontSize: 14, border: '1px solid var(--c-line)' }}
          />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
          {hits.length === 0 ? (
            <p className="px-4 py-8 text-center" style={{ fontSize: 14, color: 'var(--c-muted)' }}>No files yet.</p>
          ) : hits.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => onPick(f)}
              className="flex w-full items-center gap-3 rounded-xl px-2 text-start hover:bg-white/10"
              style={{ height: 56 }}
            >
              {f.kind === 'image' ? (
                <img src={f.url} alt="" width={40} height={40} style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover', flex: 'none' }} />
              ) : (
                <span style={{ width: 40, height: 40, borderRadius: 8, display: 'grid', placeItems: 'center', background: 'var(--c-active)', flex: 'none' }}>
                  <Icon name="document" size={20} />
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block truncate" style={{ fontSize: 14, lineHeight: '20px' }}>{f.name}</span>
                <span className="block" style={{ fontSize: 12, lineHeight: '16px', color: 'var(--c-muted)' }}>{f.kind === 'image' ? 'Image' : 'File'} · {f.size < 1024 ? `${f.size} B` : `${(f.size / 1024).toFixed(0)} KB`}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
