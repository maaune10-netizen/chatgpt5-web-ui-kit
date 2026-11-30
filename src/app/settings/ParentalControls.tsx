import { useState } from 'react';
import { Button, Link } from './ui';
import { Modal, ModalButton } from './Modal';

export default function ParentalControls() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'parent' | 'child'>('parent');
  const [phone, setPhone] = useState(false);
  const valid = phone || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);

  return (
    <div>
      <p style={{ fontSize: 14, lineHeight: '20px' }}>
        Parents and teens can link accounts, giving parents tools to adjust certain features, set limits, and add
        safeguards that work for their family. <Link>Learn more</Link>
      </p>

      <div className="mt-6">
        <Button onClick={() => setOpen(true)}>Add family member</Button>
      </div>

      {open ? (
        <Modal title="Invite family member" width={420} height={345} onClose={() => setOpen(false)}
          footer={<><ModalButton onClick={() => setOpen(false)}>Cancel</ModalButton><ModalButton primary={valid} onClick={() => valid && setOpen(false)}>Send</ModalButton></>}>
          <div className="flex items-center justify-between">
            <p style={{ fontSize: 14, fontWeight: 500 }}>Email address</p>
            <button type="button" onClick={() => setPhone(!phone)} style={{ fontSize: 14, color: 'rgb(2,133,255)' }}>Use phone</button>
          </div>
          <input value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email address" type={phone ? 'tel' : 'email'}
            style={{ marginTop: 8, width: '100%', height: 36, borderRadius: 6, border: '1px solid rgb(2,133,255)', background: 'rgb(48,48,48)', color: 'rgb(237,237,237)', fontSize: 14, padding: '0 10px' }} />
          <p style={{ marginTop: 12, fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>If your family member is new to ChatGPT, they&apos;ll be asked to create an account.</p>
          <p style={{ marginTop: 16, fontSize: 14 }}>This person is:</p>
          {([['parent', 'My parent or guardian'], ['child', 'My child']] as const).map(([v, l]) => (
            <label key={v} className="mt-2 flex items-center gap-2" style={{ fontSize: 14, cursor: 'pointer' }}>
              <input type="radio" name="family-role" checked={role === v} onChange={() => setRole(v)} />
              {l}
            </label>
          ))}
        </Modal>
      ) : null}
    </div>
  );
}
