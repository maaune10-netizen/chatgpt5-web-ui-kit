import { useEffect, useRef, type ReactNode } from 'react';
import { useDialogFocus } from '../../lib/useDialogFocus';
import { X } from 'lucide-react';

export function Modal({ title, width = 520, height, onClose, children, footer }: {
  title: string; width?: number; height?: number; onClose: () => void;
  children: ReactNode; footer?: ReactNode;
}) {
  const ref = useDialogFocus(onClose);
  const contentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const raf = requestAnimationFrame(() => { if (contentRef.current) contentRef.current.scrollLeft = 0; });
    document.body.style.overflow = 'hidden';
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[200] grid place-items-center" style={{ background: 'rgba(0,0,0,0.5)' }}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title}
        style={{ width, maxWidth: 'calc(100vw - 24px)', height, maxHeight: 'calc(100vh - 40px)', borderRadius: 24, background: 'var(--c-modal)', color: 'var(--c-text)', boxShadow: 'rgba(255,255,255,0.15) 0 0 0 0.5px, rgba(0,0,0,0.1) 0 4px 8px -2px', padding: 20, display: 'flex', flexDirection: 'column' }}>
        <div className="flex items-center justify-between">
          <h2 style={{ fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close dialog" style={{ width: 24, height: 24, display: 'grid', placeItems: 'center', borderRadius: 4 }}><X size={16} /></button>
        </div>
        <div ref={contentRef} className="min-h-0 flex-1 overflow-y-auto" style={{ marginTop: 12, overflowX: 'clip' }}>{children}</div>
        {footer ? <div className="flex justify-end gap-2" style={{ marginTop: 16 }}>{footer}</div> : null}
      </div>
    </div>
  );
}

export function ModalButton({ children, onClick, primary, disabled }: { children: ReactNode; onClick: () => void; primary?: boolean; disabled?: boolean }) {
  return <button type="button" onClick={onClick} disabled={disabled} style={{ height: 32, padding: '6px 16px', borderRadius: 9999, fontSize: 16, background: primary ? 'var(--c-text)' : 'var(--c-active)', color: primary ? 'var(--c-body)' : 'var(--c-text)', opacity: disabled ? 0.4 : 1 }}>{children}</button>;
}
