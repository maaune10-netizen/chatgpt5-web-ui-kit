import { useEffect, useRef, useState } from 'react';
import { Modal, ModalButton } from './settings/Modal';

export function NewProjectModal({ onClose, onCreate }: { onClose: () => void; onCreate: (name: string) => void }) {
  const [name, setName] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  const submit = () => {
    const n = name.trim();
    if (!n) return;
    onCreate(n);
    onClose();
  };
  return (
    <Modal title="New project" width={520} onClose={onClose}
      footer={<><ModalButton onClick={onClose}>Cancel</ModalButton><ModalButton primary onClick={submit}>Create</ModalButton></>}>
      <label style={{ display: 'block', fontSize: 14, color: 'var(--c-muted)' }}>Name</label>
      <input
        ref={ref}
        value={name}
        onChange={(e) => setName(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && submit()}
        placeholder="Project name"
        aria-label="Project name"
        style={{ marginTop: 8, width: '100%', height: 44, borderRadius: 12, background: 'rgb(48,48,48)', paddingInline: 12, fontSize: 14, outline: 'none' }}
      />
      <p style={{ marginTop: 10, fontSize: 12, lineHeight: '16px', color: 'var(--muted)' }}>Projects keep related chats, files, and instructions together.</p>
    </Modal>
  );
}
