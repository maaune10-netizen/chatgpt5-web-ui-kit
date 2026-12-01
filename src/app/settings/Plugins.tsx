import { useState } from 'react';
import { Search } from 'lucide-react';
import { Button, Row, SelectPill } from './ui';

export default function Plugins() {
  const [query, setQuery] = useState('');
  return (
    <div style={{ position: 'relative' }}>
      <div style={{ position: 'absolute', insetInlineEnd: 0, top: -82 }}>
        <Button onClick={() => window.open('https://chatgpt.com/plugins', '_blank', 'noopener')}>Browse directory</Button>
      </div>

      <label className="relative block">
        <span className="pointer-events-none absolute inset-y-0 start-3 grid place-items-center" style={{ color: 'var(--c-muted)' }}>
          <Search size={18} strokeWidth={1.7} />
        </span>
        <input
          type="search"
          placeholder="Search installed plugins"
          aria-label="Search installed plugins"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full outline-none"
          style={{ height: 40, borderRadius: 20, border: '1px solid var(--c-line)', background: 'var(--c-raised)', color: 'var(--c-text)', fontSize: 14, paddingInlineStart: 40, paddingInlineEnd: 14 }}
        />
      </label>

      <section style={{ marginTop: 40 }}>
        <Row
          title="Default permission"
          hint="Choose when plugins ask for your approval by default"
          right={<SelectPill label="Default permission" initial="Allow low-risk tools" options={["Always ask", "Allow low-risk tools", "Allow all tools"]} selected />}
        />
        <a href="https://help.openai.com/" target="_blank" rel="noopener" style={{ display: 'inline-block', marginTop: 8, fontSize: 12, lineHeight: '16px', color: 'var(--c-muted)', textDecoration: 'underline' }}>
          Learn more about plugin permissions
        </a>
      </section>

      <p style={{ marginTop: 40, fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)', textAlign: 'center' }}>
        {query.trim() ? `No installed plugins match “${query.trim()}”` : 'You haven’t installed any plugins yet'}
      </p>
    </div>
  );
}
