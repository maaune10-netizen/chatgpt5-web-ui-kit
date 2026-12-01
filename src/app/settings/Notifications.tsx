import { useEffect, useState } from 'react';
import { Row, SectionTitle } from './ui';
import { ChevronDown } from 'lucide-react';

const ROWS = [
  { title: 'Codex', hint: 'Get notified about Codex tasks.', channels: ['Push'] },
  { title: 'Group chats', hint: "You'll receive notifications for new messages from group chats.", channels: ['Push'] },
  { title: 'Health', hint: 'Get notified when your health data is ready.', channels: ['Push'] },
  { title: 'Library', hint: 'Get notified about shared files, folders, and access requests in your Library.', channels: ['Email'] },
  { title: 'Marketing', hint: 'Stay in the loop on new tools and features from ChatGPT.', channels: ['Push'] },
  { title: 'Personalized tips', hint: 'Get helpful recommendations based on your conversations with ChatGPT.', channels: ['Push', 'Email'] },
  { title: 'Projects', hint: 'Get notified when you receive an email invitation to a shared project.', channels: ['Email'] },
  { title: 'Responses', hint: 'Get notified when ChatGPT responds to requests that take time, like research or image generation.', channels: ['Push'] },
  { title: 'Tasks', hint: 'Get notified when tasks you’ve created have updates.', channels: ['Push', 'Email'] },
  { title: 'Usage', hint: "We'll notify you when limits reset for features like image creation.", channels: ['Push', 'Email'] },
];

export default function Notifications() {
  const [channels, setChannels] = useState<Record<string, string[]>>(() => {
    try { const raw = localStorage.getItem('settings:notifications'); if (raw) return JSON.parse(raw) as Record<string, string[]>; } catch {}
    return Object.fromEntries(ROWS.map((r) => [r.title, r.channels]));
  });
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== 'settings:notifications' || !e.newValue) return;
      try { setChannels(JSON.parse(e.newValue) as Record<string, string[]>); } catch {}
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => { if (!(e.target as HTMLElement).closest('[data-notification-menu]')) setOpen(null); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(null); };
    window.addEventListener('mousedown', close);
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('mousedown', close); window.removeEventListener('keydown', onKey); };
  }, [open]);
  const toggle = (title: string, ch: string) => {
    setChannels((prev) => {
      const cur = prev[title] ?? [];
      const next = cur.includes(ch) ? cur.filter((x) => x !== ch) : [...cur, ch];
      const merged = { ...prev, [title]: next };
      try { localStorage.setItem('settings:notifications', JSON.stringify(merged)); } catch {}
      return merged;
    });
  };
  return (
    <section>
      <SectionTitle>ChatGPT notifications</SectionTitle>
      <div style={{ marginTop: 20 }}>
        {ROWS.map((row) => {
          const selected = channels[row.title] ?? [];
          return (
            <Row
              key={row.title}
              title={row.title}
              hint={
                row.title === 'Tasks' ? (
                  <>
                    {row.hint}
                    <br />
                    <a href="https://chatgpt.com/scheduled" target="_blank" rel="noopener" style={{ color: 'var(--c-link)', textDecoration: 'underline' }}>Manage tasks</a>
                  </>
                ) : (
                  row.hint
                )
              }
              right={
                <div data-notification-menu style={{ position: 'relative', width: 160, display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    aria-haspopup="menu"
                    aria-expanded={open === row.title}
                    onClick={() => setOpen(open === row.title ? null : row.title)}
                    style={{ height: 36, minWidth: 76, paddingInline: 14, borderRadius: 9999, background: 'var(--c-control)', fontSize: 14, color: 'var(--c-text)', whiteSpace: 'nowrap' }}
                  >
                    {selected.length ? selected.join(', ') : 'Off'} <ChevronDown size={14} style={{ display: 'inline', verticalAlign: '-2px', marginInlineStart: 4 }} />
                  </button>
                  {open === row.title ? (
                    <div role="menu" style={{ position: 'absolute', insetInlineEnd: 0, top: 32, zIndex: 20, background: 'var(--c-raised)', border: '1px solid var(--c-line)', borderRadius: 10, padding: 6, minWidth: 140 }}>
                      {row.channels.map((ch) => (
                        <button
                          key={ch}
                          type="button"
                          role="menuitemcheckbox"
                          aria-checked={selected.includes(ch)}
                          onClick={() => toggle(row.title, ch)}
                          style={{ display: 'flex', width: '100%', alignItems: 'center', gap: 8, padding: '6px 8px', borderRadius: 6, fontSize: 14 }}
                        >
                          <span aria-hidden style={{ width: 14 }}>{selected.includes(ch) ? '✓' : ''}</span>{ch}
                        </button>
                      ))}
                    </div>
                  ) : null}
                </div>
              }
            />
          );
        })}
      </div>
    </section>
  );
}
