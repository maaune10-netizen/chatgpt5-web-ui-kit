import { useState } from 'react';
import { Search } from 'lucide-react';
import { Button, SectionTitle } from './ui';

export default function Passwords() {
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');
  return (
    <div>
      <label className="relative block">
        <span className="pointer-events-none absolute inset-y-0 start-3 grid place-items-center" style={{ color: 'var(--c-dim)' }}>
          <Search size={18} strokeWidth={1.7} />
        </span>
        <input
          type="search"
          placeholder="Search passwords"
          aria-label="Search passwords"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full outline-none"
          style={{
            height: 44,
            borderRadius: 22,
            border: 'none',
            background: 'var(--c-control)',
            color: 'var(--c-text)',
            fontSize: 14,
            paddingInlineStart: 38,
            paddingInlineEnd: 14,
          }}
        />
      </label>

      <section style={{ marginTop: 40 }}>
        <div className="flex items-center justify-between gap-4" style={{ paddingBottom: 12, borderBottom: '1px solid var(--c-line)' }}>
          <SectionTitle>Saved passwords (0)</SectionTitle>
          <Button onClick={() => { setRefreshing(true); setTimeout(() => setRefreshing(false), 700); }}>{refreshing ? 'Refreshing…' : 'Refresh'}</Button>
        </div>
        <p style={{ paddingBlock: 12, fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>{query.trim() ? `No saved passwords match “${query.trim()}”` : 'No saved passwords'}</p>
      </section>
    </div>
  );
}
