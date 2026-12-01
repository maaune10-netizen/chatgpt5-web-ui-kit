import { useEffect, type RefObject } from 'react';

/*
 * إغلاق قائمة منبثقة بالنقر خارجها أو بمفتاح Escape.
 *
 * القوائم التي لا تستعمل `Overlay` (منتقيات الإعدادات مثلًا) كانت تبقى
 * مفتوحة بعد النقر في أي مكان. والمرجع يغلقها في الحالتين.
 */
export function useDismiss(open: boolean, onClose: () => void, ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, ref]);
}
