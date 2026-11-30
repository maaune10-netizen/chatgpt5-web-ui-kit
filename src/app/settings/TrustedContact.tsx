import { useState } from 'react';
import { Button, Link } from './ui';
import { Modal, ModalButton } from './Modal';

export default function TrustedContact() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <p style={{ fontSize: 14, lineHeight: '20px' }}>
        Having a trusted contact can make it easier to get support from someone who knows you well.
      </p>

      <p className="mt-4" style={{ fontSize: 14, lineHeight: '20px' }}>
        In the future, if you discuss suicide with ChatGPT in a way that indicates a serious safety concern, we may
        automatically notify your trusted contact so they can check in with you. They must be 18+ to participate.{' '}
        <Link>Learn more</Link>
      </p>

      <div className="mt-6">
        <Button onClick={() => setOpen(true)}>Add contact</Button>
      </div>

      {open ? (
        <Modal title="Adding a trusted contact" width={480} height={599} onClose={() => setOpen(false)}
          footer={<><ModalButton onClick={() => setOpen(false)}>Close</ModalButton><ModalButton primary onClick={() => setOpen(false)}>Add a contact</ModalButton></>}>
          <p style={{ fontSize: 14, lineHeight: '20px' }}>When things feel heavy, it can be hard to reach out for help. Having a trusted contact can make it easier to get support from someone who knows you well.</p>
          <p style={{ marginTop: 12, fontSize: 14, lineHeight: '20px' }}>In the future, if you discuss suicide with ChatGPT in a way that indicates a serious safety concern, we may automatically notify your trusted contact so they can check in with you.</p>
          <p style={{ marginTop: 16, fontSize: 14, fontWeight: 500 }}>What to expect</p>
          <p style={{ marginTop: 12, fontSize: 14, fontWeight: 500 }}>Who to invite</p>
        </Modal>
      ) : null}
    </div>
  );
}
