import { useEffect } from 'react';

/*
 * تنقّل لوحة المفاتيح داخل أي `role="menu"` مفتوح.
 *
 * القوائم في المشروع تُبنى في مكوّنات مستقلّة، وأغلبها يعالج Escape
 * والنقر خارجها فقط. هذا المستمع الواحد يعطيها كلّها:
 *   ↓ / ↑  البند التالي/السابق   ·   Home / End  أوّل/آخر بند
 *   Enter   تنفيذ البند المركّز
 *
 * ولا يلمس الحقول: البحث داخل قائمة + لا يجب أن تفقد مؤشّر النصّ.
 */
export function useMenuKeys() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter'].includes(e.key)) return;
      const active = document.activeElement as HTMLElement | null;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA' || active.isContentEditable)) return;

      const menus = [...document.querySelectorAll<HTMLElement>('[role="menu"], [role="listbox"]')].filter((m) => {
        const r = m.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && getComputedStyle(m).visibility !== 'hidden';
      });
      const menu = menus[menus.length - 1];
      if (!menu) return;

      const items = [...menu.querySelectorAll<HTMLElement>('button:not([disabled]), [role="menuitem"]:not([disabled]), a[href]')].filter((el) => {
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      });
      if (!items.length) return;

      let index = active ? items.indexOf(active) : -1;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        index = index < 0 ? 0 : (index + 1) % items.length;
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        index = index < 0 ? items.length - 1 : (index - 1 + items.length) % items.length;
      } else if (e.key === 'Home') {
        e.preventDefault();
        index = 0;
      } else if (e.key === 'End') {
        e.preventDefault();
        index = items.length - 1;
      } else if (e.key === 'Enter') {
        if (index < 0) return;
        e.preventDefault();
        items[index].click();
        return;
      }
      items[index]?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
