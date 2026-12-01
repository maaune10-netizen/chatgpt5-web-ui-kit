import { useEffect } from 'react';
import { Icon } from './Icon';
import type { Project } from './store';

/*
 * منتقي المشروع من الكومبوزر.
 * يُستخدم لبدء محادثة داخل مشروع أو لنقل محادثة قائمة.
 */
export function ProjectPicker({
  projects,
  moving,
  onPick,
  onNew,
  onClose,
}: {
  projects: Project[];
  moving?: boolean;
  onPick: (id: string) => void;
  onNew: () => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[200] grid place-items-center" style={{ background: 'rgba(0,0,0,0.55)' }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label={moving ? 'Move to project' : 'Choose a project'} className="w-[min(520px,92vw)] overflow-hidden rounded-2xl" style={{ background: 'var(--c-raised)', border: '1px solid var(--c-line)', boxShadow: '0 10px 40px rgba(0,0,0,0.55)' }}>
        <div className="flex items-center gap-3 px-4" style={{ height: 56 }}>
          <p className="flex-1" style={{ fontSize: 16, fontWeight: 600 }}>{moving ? 'Move to project' : 'Choose a project'}</p>
          <button type="button" onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full hover:bg-white/10" aria-label="Close project picker">×</button>
        </div>
        <div className="max-h-[360px] overflow-y-auto px-2 pb-2">
          <button type="button" onClick={onNew} className="flex w-full items-center gap-3 rounded-xl px-2 text-start hover:bg-white/10" style={{ height: 52 }}>
            <span style={{ width: 32, height: 32, borderRadius: 8, display: 'grid', placeItems: 'center', background: 'var(--c-active)', flex: 'none' }}><Icon name="plus" size={18} /></span>
            <span style={{ fontSize: 14, fontWeight: 500 }}>New project</span>
          </button>
          {projects.length === 0 ? (
            <p className="px-3 py-6 text-center" style={{ fontSize: 14, color: 'var(--c-muted)' }}>No projects yet.</p>
          ) : projects.map((p) => (
            <button key={p.id} type="button" onClick={() => onPick(p.id)} className="flex w-full items-center gap-3 rounded-xl px-2 text-start hover:bg-white/10" style={{ height: 52 }}>
              <span style={{ width: 32, height: 32, borderRadius: 8, display: 'grid', placeItems: 'center', background: 'var(--c-active)', flex: 'none' }}><Icon name="folder" size={18} /></span>
              <span className="min-w-0 flex-1 truncate" style={{ fontSize: 14, fontWeight: 500 }}>{p.name}</span>
            </button>
          ))}
        </div>
        <div className="px-4 pb-4" style={{ fontSize: 12, color: 'var(--c-muted)' }}>
          {moving ? 'The chat keeps its messages.' : 'A new chat starts with this project’s context.'}
        </div>
      </div>
    </div>
  );
}
