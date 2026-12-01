import { useEffect, useState } from 'react';
import { Modal, ModalButton } from './Modal';

const PETS = [
  { name: 'Codex', desc: 'The original Codex companion.', img: '/pets/codex.png' },
  { name: 'Dewey', desc: 'A calm companion for focused workspace days', img: '/pets/dewey.png' },
  { name: 'Fireball', desc: 'Hot path energy for fast iteration.', img: '/pets/fireball.png' },
  { name: 'Hoots', desc: 'A sharp-eyed owl for polished work in a blink.', img: '/pets/hoots.png' },
  { name: 'Rocky', desc: 'A steady rock for when the inbox gets out of control', img: '/pets/rocky.png' },
  { name: 'Seedy', desc: 'Small green shoots for new ideas.', img: '/pets/seedy.png' },
  { name: 'Stacky', desc: 'A balanced stack for deep work.', img: '/pets/stacky.png' },
  { name: 'BSOD', desc: 'A tiny blue-screen gremlin.', img: '/pets/bsod.png' },
  { name: 'Null Signal', desc: 'Quiet signal from the void.', img: '/pets/null-signal.png' },
];

function Radio({ checked }: { checked: boolean }) {
  return (
    <span aria-hidden style={{ width: 20, height: 20, borderRadius: 9999, border: checked ? '6px solid rgb(237,237,237)' : '1.5px solid rgba(255,255,255,0.45)', flex: 'none', boxSizing: 'border-box' }} />
  );
}

export default function Pets() {
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState<string | null>(() => {
    try { return localStorage.getItem('settings:pet'); } catch { return null; }
  });
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'settings:pet') setSelected(e.newValue);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  const choose = (v: string) => { setSelected(v); try { localStorage.setItem('settings:pet', v); } catch {} };

  return (
    <div>
      <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)', paddingBlock: 8 }}>Pet options</p>
      <button type="button" onClick={() => setCreateOpen(true)} className="flex w-full items-center gap-4 text-left" style={{ paddingBlock: 16 }}>
        <span style={{ width: 40, height: 40, display: 'grid', placeItems: 'center', flex: 'none' }}>
          <span style={{ width: 30, height: 30, borderRadius: 9999, border: '2px solid var(--c-text)', display: 'grid', placeItems: 'center', fontSize: 20 }}>+</span>
        </span>
        <span className="min-w-0 flex-1">
          <span style={{ display: 'block', fontSize: 16, lineHeight: '20px', fontWeight: 500 }}>Create a pet with ChatGPT</span>
          <span style={{ display: 'block', fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>Describe what you want, and ChatGPT will make it for you</span>
        </span>
      </button>

      <div role="radiogroup" aria-label="Pet options">
        {PETS.map((pet) => (
          <label key={pet.name} className="flex w-full cursor-pointer items-center gap-4 text-left" style={{ paddingBlock: 16, borderTop: '1px solid var(--c-line)' }}>
            <input type="radio" name="pet" checked={selected === pet.name} onChange={() => choose(pet.name)} style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} />
            <img src={pet.img} alt="" width={40} height={43} style={{ flex: 'none', objectFit: 'contain' }} />
            <span className="min-w-0 flex-1">
              <span style={{ display: 'block', fontSize: 16, lineHeight: '20px', fontWeight: 500 }}>{pet.name}</span>
              <span style={{ display: 'block', fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>{pet.desc}</span>
            </span>
            <Radio checked={selected === pet.name} />
          </label>
        ))}
        <label className="flex w-full cursor-pointer items-center gap-4 text-left" style={{ paddingBlock: 16, borderTop: '1px solid var(--c-line)' }}>
          <input type="radio" name="pet" checked={selected === 'none'} onChange={() => choose('none')} style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} />
          <span style={{ width: 40, flex: 'none' }} />
          <span className="min-w-0 flex-1">
            <span style={{ display: 'block', fontSize: 16, lineHeight: '20px', fontWeight: 500 }}>Do not show pet</span>
          </span>
          <Radio checked={selected === 'none'} />
        </label>
      </div>
      {createOpen ? (
        <Modal title="Create a pet" width={520} height={440} onClose={() => setCreateOpen(false)} footer={<ModalButton onClick={() => setCreateOpen(false)} primary>Upgrade to try</ModalButton>}>
          <p style={{ fontSize: 14, color: 'var(--c-muted)' }}>Create a personalized companion with ChatGPT Work.</p>
        </Modal>
      ) : null}
    </div>
  );
}
