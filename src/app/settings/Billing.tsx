import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { Button, Row, SectionTitle } from './ui';
import { Modal, ModalButton } from './Modal';

export default function Billing() {
  const [editOpen, setEditOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  return (
    <div>
      <div className="flex items-center gap-4" style={{ paddingBlock: 12 }}>
        <div className="min-w-0 flex-1">
          <p style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>ChatGPT Free</p>
          <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>Intelligence for everyday tasks</p>
        </div>
        <button type="button" onClick={() => window.open('https://chatgpt.com/pricing', '_blank', 'noopener')} style={{ height: 36, paddingInline: 16, borderRadius: 9999, background: 'rgb(237,237,237)', color: 'rgb(13,13,13)', fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}><Sparkles size={14} /> Upgrade</button>
      </div>

      <section style={{ marginTop: 72 }}>
        <div className="flex items-start justify-between gap-4" style={{ marginBottom: 8 }}>
          <SectionTitle>Billing information</SectionTitle>
          <Button onClick={() => setEditOpen(true)}>Edit</Button>
        </div>
        <Row title="Billing email" hint="aaaann3@outlook.sa" />
      </section>

      <section style={{ marginTop: 64 }}>
        <div className="flex items-start justify-between gap-4">
          <SectionTitle>Payment methods</SectionTitle>
          <Button onClick={() => setAddOpen(true)}>Add new</Button>
        </div>
        <p style={{ borderTop: '1px solid var(--c-line)', paddingBlock: 12, fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>No payment methods available</p>
      </section>
      {editOpen ? (
        <Modal title="Edit billing information" width={520} height={190} onClose={() => setEditOpen(false)}
          footer={<><ModalButton onClick={() => setEditOpen(false)}>Cancel</ModalButton><ModalButton primary onClick={() => window.open('https://chatgpt.com/settings/billing', '_blank', 'noopener')}>Open billing</ModalButton></>}>
          <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>Billing details are managed securely on chatgpt.com. This clone does not store payment information.</p>
        </Modal>
      ) : null}
      {addOpen ? (
        <Modal title="Add payment method" width={540} height={190} onClose={() => setAddOpen(false)}
          footer={<><ModalButton onClick={() => setAddOpen(false)}>Cancel</ModalButton><ModalButton primary onClick={() => window.open('https://chatgpt.com/settings/billing', '_blank', 'noopener')}>Open billing</ModalButton></>}>
          <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>Payment methods are added on chatgpt.com. Continue there to add or change a card.</p>
        </Modal>
      ) : null}
    </div>
  );
}
