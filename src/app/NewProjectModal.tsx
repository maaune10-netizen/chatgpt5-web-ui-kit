import { useEffect, useRef, useState } from 'react';
import { Modal, ModalButton } from './settings/Modal';
import { Icon } from './Icon';

const ICONS = ['folder', 'star', 'book', 'brain', 'code', 'globe'];
const COLORS = ['#19c37d', '#3b82f6', '#a855f7', '#ef4444', '#f59e0b', '#ec4899', '#14b8a6', '#8b5cf6'];

export type ProjectMeta = { icon: string; color: string; memory: 'default' | 'project' };

export function NewProjectModal({ onClose, onCreate }: { onClose: () => void; onCreate: (name: string, meta: ProjectMeta) => void }) {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState(ICONS[0]);
  const [color, setColor] = useState(COLORS[0]);
  const [memory, setMemory] = useState<'default' | 'project'>('default');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  const submit = () => {
    const n = name.trim();
    if (!n) return;
    onCreate(n, { icon, color, memory });
    onClose();
  };
  return (
    <Modal title="New project" width={480} onClose={onClose}
      footer={<><ModalButton onClick={onClose}>Cancel</ModalButton><ModalButton primary disabled={!name.trim()} onClick={submit}>Create project</ModalButton></>}>
      <div className="flex items-center gap-3">
        <span aria-hidden style={{ width: 56, height: 56, borderRadius: 16, background: color, color: '#fff', display: 'grid', placeItems: 'center', flex: 'none' }}>
          <Icon name={icon} size={26} />
        </span>
        <input
          ref={ref}
          data-autofocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          placeholder="Project name"
          aria-label="Project name"
          style={{ flex: 1, height: 48, borderRadius: 12, background: 'rgb(48,48,48)', paddingInline: 14, fontSize: 16, outline: 'none' }}
        />
      </div>

      <p style={{ marginTop: 20, fontSize: 14, fontWeight: 500 }}>Choose an icon and color</p>
      <div className="flex flex-wrap items-center gap-2" style={{ marginTop: 10 }}>
        {ICONS.map((i) => (
          <button key={i} type="button" onClick={() => setIcon(i)} aria-label={`Icon ${i}`} aria-pressed={icon === i}
            style={{ width: 36, height: 36, borderRadius: 10, display: 'grid', placeItems: 'center', background: icon === i ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.05)', border: `1px solid ${icon === i ? 'rgba(255,255,255,0.3)' : 'transparent'}` }}>
            <Icon name={i} size={18} />
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2" style={{ marginTop: 10 }}>
        {COLORS.map((c) => (
          <button key={c} type="button" onClick={() => setColor(c)} aria-label={`Color ${c}`} aria-pressed={color === c}
            style={{ width: 26, height: 26, borderRadius: 9999, background: c, outline: color === c ? '2px solid var(--c-text)' : 'none', outlineOffset: 2 }} />
        ))}
      </div>

      <div style={{ marginTop: 22 }}>
        <p style={{ fontSize: 14, fontWeight: 500 }}>Project memory</p>
        <div className="flex gap-2" style={{ marginTop: 8 }}>
          {([['default', 'Default'], ['project', 'Project-only']] as const).map(([k, label]) => (
            <button key={k} type="button" onClick={() => setMemory(k)} aria-pressed={memory === k}
              style={{ height: 34, paddingInline: 14, borderRadius: 9999, fontSize: 14, background: memory === k ? 'var(--c-text)' : 'rgba(255,255,255,0.06)', color: memory === k ? 'var(--c-body)' : 'var(--c-text)', border: '1px solid rgba(255,255,255,0.12)' }}>
              {label}
            </button>
          ))}
        </div>
        <p style={{ marginTop: 8, fontSize: 12, lineHeight: '16px', color: 'var(--c-muted)' }}>
          {memory === 'default' ? 'Uses your saved memories across ChatGPT.' : 'Only uses chats and files inside this project.'}
        </p>
      </div>
    </Modal>
  );
}
