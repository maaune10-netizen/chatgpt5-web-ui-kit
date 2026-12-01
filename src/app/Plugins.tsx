import { useEffect, useState } from 'react';
import { Modal, ModalButton } from './settings/Modal';
import { Icon } from './Icon';
import { PLUGIN_CATEGORIES } from './plugin-categories';

/*
 * `/plugins` — مقيسة من الالتقاط الحيّ:
 *   الشريط العلوي 52 · قرص Plugins · Skills · ترس · Add أبيض
 *   المحتوى من x=203 · العنوان 28/600 · الشرح 16/26
 *   التبويب Public 72×36 · الأقسام 18/500 · الشبكة عمودان 448×64 بفجوة 24
 *   أيقونة 40×40 نصف قطر 8 · العنوان 16/24 · الشرح 14/20
 */

type Plugin = { name: string; desc: string; bg: string; fg: string; mark: string; logo?: string };

const POPULAR: Plugin[] = [
  { name: 'Gmail', desc: 'Read and manage Gmail', logo: 'gmail', bg: '#fff', fg: '#d93025', mark: 'M' },
  { name: 'Google Drive', desc: 'Drive, Docs, Sheets or Slides', logo: 'googledrive', bg: '#fff', fg: '#1a73e8', mark: '▲' },
  { name: 'Remote Desktop Commander', desc: 'Use your computer from chat', bg: '#111', fg: '#fff', mark: 'D' },
  { name: 'Health', desc: 'Explore your health data', bg: '#fff', fg: '#e5484d', mark: '♥' },
  { name: 'GitHub', desc: 'Triage PRs, issues, CI, and publish flows', logo: 'github', bg: '#111', fg: '#fff', mark: '◖' },
  { name: 'Supabase', desc: 'Manage and query databases', logo: 'supabase', bg: '#161616', fg: '#3ecf8e', mark: 'ϟ' },
];

const NEW: Plugin[] = [
  { name: 'Shop', desc: 'Shop millions of stores', logo: 'shopify', bg: '#5b2ee6', fg: '#fff', mark: 'S' },
  { name: 'Best Buy', desc: 'Discovery & suggestions', bg: '#0046be', fg: '#ffe000', mark: 'BB' },
  { name: 'Booking.com', desc: 'Find all best stays and more.', logo: 'bookingdotcom', bg: '#003b95', fg: '#fff', mark: 'B.' },
  { name: 'iCloud Mail', desc: 'Read and manage iCloud email', logo: 'icloud', bg: '#3aa0f5', fg: '#fff', mark: '✉' },
  { name: 'iCloud Calendar', desc: 'Read and manage iCloud events', logo: 'apple', bg: '#fff', fg: '#111', mark: '1' },
  { name: 'ElevenLabs', desc: 'Voice agents and media', logo: 'elevenlabs', bg: '#000', fg: '#fff', mark: 'II' },
];

function Row({ p, onClick, connected }: { p: Plugin; onClick: () => void; connected?: boolean }) {
  return (
    <button type="button" onClick={onClick} className="plugin-row flex items-center gap-4 text-start transition-colors hover:bg-white/[0.03]" style={{ height: 64, paddingInline: 8, borderRadius: 12 }}>
      <span style={{ width: 40, height: 40, borderRadius: 8, background: p.logo ? '#fff' : p.bg, color: p.fg, display: 'grid', placeItems: 'center', fontSize: 16, fontWeight: 700, flex: 'none', overflow: 'hidden' }}>{p.logo ? <img src={`/plugins/${p.logo}.svg`} alt="" width={24} height={24} style={{ width: 24, height: 24, objectFit: 'contain' }} /> : p.mark}</span>
      <span className="min-w-0 flex-1">
        <span style={{ display: 'block', fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{p.name}</span>
        <span style={{ display: 'block', fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>{p.desc}</span>
      </span>
      <span aria-hidden style={{ fontSize: 24, lineHeight: 1, color: connected ? 'rgb(74,222,128)' : 'var(--c-text)', flex: 'none' }}>{connected ? '✓' : '+'}</span>
    </button>
  );
}

function PersonalPlugins({
  items,
  onAdd,
  onSelect,
  connected,
}: {
  items: Plugin[];
  onAdd: () => void;
  onSelect: (p: Plugin) => void;
  connected: Record<string, boolean>;
}) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center" style={{ marginTop: 180 }}>
        <p style={{ fontSize: 18, lineHeight: '26px', fontWeight: 500 }}>No personal plugins yet</p>
        <p style={{ marginTop: 4, fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>Add a plugin to use it in your chats.</p>
        <button type="button" onClick={onAdd} className="rounded-full" style={{ marginTop: 24, height: 36, paddingInline: 16, background: 'var(--c-text)', color: 'var(--c-body)', fontSize: 14, fontWeight: 500 }}>Add plugin</button>
      </div>
    );
  }
  return (
    <section style={{ marginTop: 61, paddingInline: 12 }}>
      <h2 style={{ fontSize: 18, lineHeight: '28px', fontWeight: 500 }}>Personal</h2>
      <div className="plugins-grid" style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: 24, rowGap: 8 }}>
        {items.map((p) => <Row key={p.name} p={p} connected={!!connected[p.name]} onClick={() => onSelect(p)} />)}
      </div>
    </section>
  );
}

export function PluginsPage({ ready = true }: { ready?: boolean }) {
  const [tab, setTab] = useState<'plugins' | 'skills'>('plugins');
  const [audience, setAudience] = useState<'public' | 'personal'>('public');
  const [closed, setClosed] = useState<Record<string, boolean>>({});
  const toggleSection = (key: string) => setClosed((c) => ({ ...c, [key]: !c[key] }));
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Plugin | null>(null);
  /*
   * لا اتصال وهمي: الدليل العام يحتاج OAuth لكل مزوّد، وهذا البناء المحلي
   * لا يملك مفاتيحه. الحالة القديمة المحفوظة كانت تُظهر «Connected» بلا
   * اتصال حقيقي، فتُهمَل ولا تُستعاد.
   */
  const [connected, setConnected] = useState<Record<string, boolean>>({});
  const [addOpen, setAddOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [customPlugins, setCustomPlugins] = useState<Plugin[]>(() => { try { return JSON.parse(localStorage.getItem('gpt5.plugins.custom') || '[]'); } catch { return []; } });
  useEffect(() => { try { localStorage.removeItem('gpt5.plugins.connected'); } catch {} }, []);
  useEffect(() => { try { localStorage.setItem('gpt5.plugins.custom', JSON.stringify(customPlugins)); } catch {} }, [customPlugins]);
  const filt = (list: Plugin[]) => {
    const q = query.trim().toLowerCase();
    return q ? list.filter((p) => (p.name + ' ' + p.desc).toLowerCase().includes(q)) : list;
  };

  if (!ready) {
    return (
      <div className="h-full overflow-y-auto" aria-busy="true" aria-label="Loading plugins">
        <div className="page-pad" style={{ paddingInline: '21px 29px', paddingTop: 28 }}>
          <div style={{ width: 120, height: 36, borderRadius: 8, background: 'var(--c-raised)' }} />
          <div style={{ width: 460, maxWidth: '100%', height: 26, borderRadius: 6, background: 'var(--c-raised)', marginTop: 10 }} />
          <div style={{ width: '100%', height: 36, borderRadius: 9999, background: 'var(--c-raised)', marginTop: 20 }} />
          <div style={{ width: 160, height: 36, borderRadius: 9999, background: 'var(--c-raised)', marginTop: 36 }} />
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ marginTop: i === 0 ? 61 : 28 }}>
              <div style={{ width: 180, height: 24, borderRadius: 6, background: 'var(--c-raised)' }} />
              <div className="plugins-grid" style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: 24, rowGap: 8 }}>
                {[0, 1, 2, 3].map((j) => <div key={j} style={{ height: 64, borderRadius: 12, background: 'var(--c-raised)' }} />)}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto">
      <div className="flex items-center justify-between" style={{ height: 52, paddingInline: 8 }}>
        <div className="flex items-center gap-1" style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 9999, padding: 2 }}>
          {(['plugins', 'skills'] as const).map((k) => (
            <button key={k} type="button" onClick={() => setTab(k)} style={{ height: 36, paddingInline: 16, borderRadius: 9999, background: tab === k ? 'rgba(255,255,255,0.12)' : 'transparent', fontSize: 14, fontWeight: 500 }}>{k === 'plugins' ? 'Plugins' : 'Skills'}</button>
          ))}
        </div>
        <div className="flex items-center gap-2" style={{ paddingInlineEnd: 0 }}>
          <button type="button" aria-label="Settings" onClick={() => setSettingsOpen(true)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-white/10" style={{ color: 'var(--c-muted)' }}>
            <Icon name="settings" size={20} />
          </button>
          {tab === 'plugins' && <button type="button" onClick={() => setAddOpen(true)} className="rounded-full" style={{ height: 36, paddingInline: 16, background: 'var(--c-text)', color: 'var(--c-body)', fontSize: 14, fontWeight: 500 }}>Add</button>}
        </div>
      </div>

      <div className="page-pad" style={{ paddingInline: '21px 29px', paddingTop: 28, paddingBottom: 80 }}>
        <h1 style={{ fontSize: 24, lineHeight: '36px', fontWeight: 500 }}>Plugins</h1>
        <p style={{ marginTop: 2, fontSize: 16, lineHeight: '26px', color: 'var(--c-text)' }}>Connect plugins to let ChatGPT work across your tools</p>
        <label className="plugins-search flex items-center" style={{ marginTop: 20, width: '100%', height: 36, borderRadius: 9999, background: 'rgb(27,27,27)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <svg width={18} height={18} viewBox="0 0 20 20" fill="currentColor" aria-hidden style={{ marginInlineStart: 14, color: 'var(--c-muted)' }}>
            <use href="/home-icons.svg#codex-icon-magnifying-glass-lg-light-16" />
          </svg>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tab === 'plugins' ? 'Search plugins' : 'Search skills'} aria-label={tab === 'plugins' ? 'Search plugins' : 'Search skills'} className="bg-transparent outline-none" style={{ flex: 1, paddingInline: '10px 14px', fontSize: 14 }} />
        </label>

        <div style={{ display: tab === 'plugins' ? 'contents' : 'none' }}>
        <div className="flex items-center gap-1" style={{ marginTop: 36, marginInlineStart: 12 }}>
          {(['public', 'personal'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setAudience(k)}
              aria-pressed={audience === k}
              style={{
                height: 36,
                paddingInline: 16,
                borderRadius: 9999,
                background: audience === k ? 'rgba(255,255,255,0.1)' : 'transparent',
                color: audience === k ? 'var(--c-text)' : 'var(--c-muted)',
                fontSize: 14,
                fontWeight: 500,
              }}
            >
              {k === 'public' ? 'Public' : 'Personal'}
            </button>
          ))}
        </div>

        {audience === 'personal' ? (
          <PersonalPlugins
            items={filt(
              Array.from(
                new Map(
                  [...customPlugins, ...POPULAR, ...NEW, ...PLUGIN_CATEGORIES.flatMap((c) => c.items.map(({ name, desc }) => ({ name, desc, bg: '#303030', fg: '#fff', mark: name.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || 'P' })))]
                    .filter((p) => connected[p.name] || customPlugins.some((c) => c.name === p.name))
                    .map((p) => [p.name, p]),
                ).values(),
              ),
            )}
            onAdd={() => setAddOpen(true)}
            onSelect={setSelected}
            connected={connected}
          />
        ) : (
          <>
          {[
            ['Popular', POPULAR],
            ['New & Noteworthy', NEW],
          ].map(([title, list]) => (
          <section key={title as string} style={{ marginTop: 61, paddingInline: 12 }}>
            <button type="button" onClick={() => toggleSection(title as string)} aria-expanded={!closed[title as string]} className="flex items-center gap-1" style={{ fontSize: 18, lineHeight: '28px', fontWeight: 500 }}>
              {title as string}
              <span aria-hidden style={{ color: 'var(--c-muted)', display: 'inline-block', transform: closed[title as string] ? 'rotate(90deg)' : 'none' }}>›</span>
            </button>
            {!closed[title as string] && <div className="plugins-grid" style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: 24, rowGap: 8 }}>
              {filt([...(list as Plugin[]), ...(title === 'Popular' ? customPlugins : [])]).map((p) => <Row key={p.name} p={p} connected={!!connected[p.name]} onClick={() => setSelected(p)} />)}
            </div>}
          </section>
        ))}
        {PLUGIN_CATEGORIES.map((cat) => (
          <section key={cat.title} style={{ marginTop: 61, paddingInline: 12 }}>
            <button type="button" onClick={() => toggleSection(cat.title)} aria-expanded={!closed[cat.title]} className="flex items-center gap-1" style={{ fontSize: 18, lineHeight: '28px', fontWeight: 500 }}>
              {cat.title}
              <span aria-hidden style={{ color: 'var(--c-muted)', display: 'inline-block', transform: closed[cat.title] ? 'rotate(90deg)' : 'none' }}>›</span>
            </button>
            {!closed[cat.title] && <div className="plugins-grid" style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: 24, rowGap: 8 }}>
              {filt(cat.items.map(({ name, desc }) => ({ name, desc, bg: '#303030', fg: '#fff', mark: name.replace(/[^A-Za-z0-9]/g, '').slice(0, 2).toUpperCase() || 'P' }))).map((p) => (
                <Row key={`${cat.title}-${p.name}`} p={p} connected={!!connected[p.name]} onClick={() => setSelected(p)} />
              ))}
            </div>}
          </section>
        ))}
          </>
        )}
        </div>
        {tab === 'skills' && (
          <div className="flex flex-col items-center" style={{ marginTop: 180 }}>
            <span className="grid h-12 w-12 place-items-center rounded-full" style={{ background: 'var(--c-raised)', color: 'var(--c-muted)' }}>
              <Icon name="brain" size={24} />
            </span>
            <p style={{ marginTop: 16, fontSize: 18, lineHeight: '26px', fontWeight: 500 }}>No skills yet</p>
            <p style={{ marginTop: 4, fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>Skills you add will appear here.</p>
          </div>
        )}
      </div>
      {addOpen && (
        <Modal title="Add plugin" width={520} onClose={() => setAddOpen(false)}
          footer={<><ModalButton onClick={() => setAddOpen(false)}>Cancel</ModalButton><ModalButton primary onClick={() => {
            const n = newName.trim();
            if (!n) return;
            setCustomPlugins((c) => [...c, { name: n, desc: 'Custom plugin', bg: '#303030', fg: '#fff', mark: n.slice(0, 2).toUpperCase() }]);
            setNewName('');
            setAddOpen(false);
          }}>Add</ModalButton></>}>
          <label style={{ fontSize: 14, color: 'var(--c-muted)' }}>Plugin name</label>
          <input value={newName} onChange={(e) => setNewName(e.target.value)} aria-label="Plugin name" placeholder="e.g. Notion" style={{ marginTop: 8, width: '100%', height: 44, borderRadius: 12, background: 'rgb(48,48,48)', paddingInline: 12, fontSize: 14, outline: 'none' }} />
          <p style={{ marginTop: 10, fontSize: 12, lineHeight: '16px', color: 'var(--c-muted)' }}>Adding creates a local entry; authentication happens with the provider.</p>
        </Modal>
      )}
      {settingsOpen && (
        <Modal title="Plugin settings" width={520} onClose={() => setSettingsOpen(false)} footer={<ModalButton primary onClick={() => setSettingsOpen(false)}>Done</ModalButton>}>
          {[
            ['Show plugin suggestions', 'Suggest relevant plugins in chats.'],
            ['Allow personal plugins', 'Let plugins access this workspace.'],
          ].map(([t, h]) => (
            <div key={t} className="flex items-center justify-between" style={{ paddingBlock: 12, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
              <div>
                <p style={{ fontSize: 14 }}>{t}</p>
                <p style={{ fontSize: 12, color: 'var(--c-muted)' }}>{h}</p>
              </div>
              <span role="switch" aria-checked="true" aria-label={t} style={{ width: 32, height: 20, borderRadius: 9999, background: 'rgb(2,133,255)', display: 'flex', justifyContent: 'flex-end', alignItems: 'center', padding: 2 }}>
                <span style={{ width: 16, height: 16, borderRadius: 9999, background: '#fff' }} />
              </span>
            </div>
          ))}
        </Modal>
      )}
      {selected && (
        <Modal title={selected.name} width={520} onClose={() => setSelected(null)}
          footer={<><ModalButton onClick={() => setSelected(null)}>{connected[selected.name] ? 'Cancel' : 'Close'}</ModalButton>{connected[selected.name] ? <ModalButton primary onClick={() => { setConnected((c) => ({ ...c, [selected.name]: false })); setSelected(null); }}>Disconnect</ModalButton> : <ModalButton primary disabled onClick={() => {}}>Connect</ModalButton>}</>}>
          <div className="flex items-center gap-3">
            <span style={{ width: 48, height: 48, borderRadius: 10, background: selected.logo ? '#fff' : selected.bg, display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
              {selected.logo ? <img src={`/plugins/${selected.logo}.svg`} alt="" width={28} height={28} /> : <span style={{ color: selected.fg, fontWeight: 700 }}>{selected.mark}</span>}
            </span>
            <div>
              <p style={{ fontSize: 16, fontWeight: 500 }}>{selected.name}</p>
              <p style={{ fontSize: 14, color: 'var(--c-muted)' }}>{selected.desc}</p>
            </div>
          </div>
          <p style={{ marginTop: 16, fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>
            Connecting lets ChatGPT read and act in {selected.name}. You can disconnect at any time.
          </p>
          {!connected[selected.name] ? (
            <p role="status" style={{ marginTop: 10, fontSize: 13, lineHeight: '19px', color: 'rgb(255, 179, 96)' }}>
              OAuth is not configured in this local build, so no connection can be created.
            </p>
          ) : null}
        </Modal>
      )}
    </div>
  );
}
