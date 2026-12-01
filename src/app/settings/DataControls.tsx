import { useEffect, useState } from 'react';
import { copyText } from '../../lib/clipboard';
import { ChevronRight } from 'lucide-react';
import { Modal, ModalButton } from './Modal';
import { Button, Link, Row, Toggle } from './ui';

function CookieToggle({ label, locked }: { label: string; locked: boolean }) {
  const key = 'settings:cookie:' + label;
  const [on, setOn] = useState(() => { try { const v = localStorage.getItem(key); return locked || (v === null ? locked : v === '1'); } catch { return locked; } });
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key || locked) return;
      setOn(e.newValue === '1');
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [key, locked]);
  const flip = () => { if (locked) return; setOn((v) => { const n = !v; try { localStorage.setItem(key, n ? '1' : '0'); } catch {} return n; }); };
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={locked}
      onClick={flip}
      style={{ width: 32, height: 20, borderRadius: 9999, padding: 2, background: on ? 'rgb(2,133,255)' : 'rgba(255,255,255,0.1)', transition: 'background-color 150ms ease', display: 'flex', alignItems: 'center', justifyContent: on ? 'flex-end' : 'flex-start', flex: 'none', opacity: locked ? 1 : 1 }}>
      <span style={{ width: 16, height: 16, borderRadius: 9999, background: '#fff', display: 'block' }} />
    </button>
  );
}

function LinkRow({ title, hint, onClick }: { title: string; hint: string; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-4 text-start"
      style={{ paddingBlock: 12, borderTop: '1px solid var(--c-line)' }}
    >
      <span className="min-w-0 flex-1">
        <span style={{ display: 'block', fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>{title}</span>
        <span style={{ display: 'block', fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>{hint}</span>
      </span>
      <span className="shrink-0" style={{ color: 'var(--c-dim)' }}>
        <ChevronRight size={20} strokeWidth={1.7} />
      </span>
    </button>
  );
}

export default function DataControls({ view = null, onView }: { view?: string | null; onView?: (v: string | null) => void } = {}) {
  const [modal, setModal] = useState<null | 'shared' | 'archive' | 'delete' | 'cookie'>(null);
  const [locOn, setLocOn] = useState(() => { try { return localStorage.getItem('settings:location') === '1'; } catch { return false; } });
  const [locMsg, setLocMsg] = useState('');
  const [shares, setShares] = useState<Array<{ token: string; createdAt: number; conversationId: string; title: string }>>([]);
  const [sharesLoading, setSharesLoading] = useState(false);
  const [sharesError, setSharesError] = useState('');
  const [copied, setCopied] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const exportData = async () => {
    setExporting(true);
    setExportError('');
    try {
      const [state, archived] = await Promise.all([
        fetch('/api/state').then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`)))),
        fetch('/api/archived').then((r) => (r.ok ? r.json() : [])),
      ]);
      const settings: Record<string, string> = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('settings:')) settings[k] = localStorage.getItem(k) || '';
      }
      const payload = {
        exportedAt: new Date().toISOString(),
        settings,
        conversations: state.conversations || [],
        archived: archived || [],
        projects: state.projects || [],
        files: state.files || [],
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'chatgpt-export.json';
      a.click();
      URL.revokeObjectURL(a.href);
    } catch (e) {
      setExportError((e as Error).message);
    } finally {
      setExporting(false);
    }
  };
  const loadShares = async () => {
    setSharesLoading(true);
    setSharesError('');
    try {
      const r = await fetch('/api/shares');
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      setShares(await r.json());
    } catch (e) {
      setSharesError((e as Error).message);
    } finally {
      setSharesLoading(false);
    }
  };
  const revoke = async (token: string) => {
    try {
      const r = await fetch(`/api/shares/${token}`, { method: 'DELETE' });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      setShares((prev) => prev.filter((x) => x.token !== token));
    } catch (e) {
      setSharesError((e as Error).message);
    }
  };
  useEffect(() => {
    if (modal === 'shared') void loadShares();
  }, [modal]);
  const [adsDelete, setAdsDelete] = useState(false);
  if (view) {
    const back = () => onView?.(null);
    return (
      <div>
        <button type="button" onClick={back} className="flex items-center gap-2" style={{ fontSize: 14, color: 'var(--c-muted)', marginBottom: 12 }}>
          ← Back
        </button>
        {view === 'information-sharing' ? (
          <div>
            <p style={{ fontSize: 14, color: 'var(--c-muted)' }}>See or remove permission to autofill your contact information in app forms</p>
            <h2 style={{ marginTop: 24, fontSize: 16, fontWeight: 500 }}>Apps with access</h2>
            <p style={{ marginTop: 4, fontSize: 14, color: 'var(--c-muted)' }}>Manage apps that can automatically fill your contact information</p>
            <p style={{ marginTop: 20, fontSize: 14 }}>No apps are currently allowed to receive this information</p>
          </div>
        ) : view === 'ads-history' ? (
          <div>
            <p style={{ fontSize: 14, color: 'var(--c-muted)' }}>See the ads you’ve viewed or interacted with. You’re always in control — you can clear your history at any time.</p>
            <p style={{ marginTop: 20, fontSize: 14, fontWeight: 500 }}>No ad history</p>
            <p style={{ marginTop: 4, fontSize: 14, color: 'var(--c-muted)' }}>Ads you view in ChatGPT will appear here</p>
          </div>
        ) : view === 'ads-topics' ? (
          <div>
            <p style={{ fontSize: 14, color: 'var(--c-muted)' }}>See which topics can influence the ads you see</p>
            <p style={{ marginTop: 20, fontSize: 14, fontWeight: 500 }}>No topics yet</p>
            <p style={{ marginTop: 4, fontSize: 14, color: 'var(--c-muted)' }}>ChatGPT may use topics to make ads more relevant. Topics may be based on your activity or feedback on ads.</p>
          </div>
        ) : view === 'ads' ? (
          <div>
            <p style={{ fontSize: 14, color: 'var(--c-muted)' }}>Choose how ads are personalized and manage your ad history</p>
            {[['History', 'Review ads you’ve seen or opened', 'ads-history'], ['Topics', 'Review the topics used to personalize ads', 'ads-topics']].map(([t, h, v]) => (
              <button key={t} type="button" onClick={() => onView?.(v)} className="flex w-full items-center justify-between py-3 text-start" style={{ borderTop: '1px solid var(--c-line)', marginTop: 8 }}>
                <span><span style={{ display: 'block', fontSize: 14, fontWeight: 500 }}>{t}</span><span style={{ display: 'block', fontSize: 14, color: 'var(--c-muted)' }}>{h}</span></span>
                <ChevronRight size={18} style={{ color: 'var(--c-muted)' }} />
              </button>
            ))}
            <div className="flex items-center justify-between py-3" style={{ borderTop: '1px solid var(--c-line)' }}>
              <div><p style={{ fontSize: 14, fontWeight: 500 }}>Delete ads data</p><p style={{ fontSize: 14, color: 'var(--c-muted)' }}>Clear all ads history and topics data. This won&apos;t affect your chats.</p></div>
              <button type="button" onClick={() => setAdsDelete(true)} style={{ height: 36, paddingInline: 16, borderRadius: 9999, background: 'rgba(255,255,255,0.05)', fontSize: 14 }}>Delete</button>
            </div>
            <h2 style={{ marginTop: 24, fontSize: 16, fontWeight: 500 }}>Ads personalization</h2>
            <div className="flex items-start justify-between gap-4 py-3" style={{ borderTop: '1px solid var(--c-line)' }}>
              <div><p style={{ fontSize: 14, fontWeight: 500 }}>Personalize ads</p><p style={{ fontSize: 14, color: 'var(--c-muted)' }}>Allow ChatGPT to use your past chats, activity, and preferences to select ads. Ads may still be based on your current chat.</p></div>
              <Toggle label="Personalize ads" initial={false} />
            </div>
            <div className="flex items-center justify-between py-3" style={{ borderTop: '1px solid var(--c-line)' }}>
              <div><p style={{ fontSize: 14, fontWeight: 500 }}>Change plan to go ad-free</p><p style={{ fontSize: 14, color: 'var(--c-muted)' }}>See plans that offer an ad-free experience</p></div>
              <button type="button" onClick={() => window.open('https://chatgpt.com/pricing', '_blank', 'noopener')} style={{ height: 36, paddingInline: 16, borderRadius: 9999, background: 'rgba(255,255,255,0.05)', fontSize: 14 }}>Change plan</button>
            </div>
            {adsDelete ? (
              <Modal title="Delete all ads data?" width={520} height={167} onClose={() => setAdsDelete(false)} footer={<><ModalButton onClick={() => setAdsDelete(false)}>Cancel</ModalButton><ModalButton primary onClick={() => { try { for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k && (k.startsWith('settings:cookie:') || k.startsWith('settings:ads'))) localStorage.removeItem(k); } } catch {} setAdsDelete(false); }}>Delete</ModalButton></>}>
                <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>This will permanently delete your ads history and ads topics data. This action cannot be undone.</p>
              </Modal>
            ) : null}
          </div>
        ) : (
          <div>
            <p style={{ fontSize: 14, color: 'var(--c-muted)' }}>Choose how your data can be used for marketing</p>
            {[['Marketing measurement', 'These cookies help us measure the effectiveness of our marketing campaigns.'],
              ['Personalized marketing', 'This helps us personalize and measure OpenAI’s own marketing on third-party platforms.']].map(([t, h]) => (
              <div key={t} className="flex items-start justify-between gap-4 py-3" style={{ borderTop: '1px solid var(--c-line)', marginTop: 8 }}>
                <div><p style={{ fontSize: 14, fontWeight: 500 }}>{t}</p><p style={{ fontSize: 14, color: 'var(--c-muted)' }}>{h}</p></div>
                <Toggle label={t} initial={false} />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
  return (
    <div>
      <Row
        title="Shared links"
        hint="Review links you’ve created to share chats"
        right={<Button onClick={() => setModal('shared')}>Manage</Button>}
      />
      <Row
        title="Improve the model for everyone"
        hint="Control whether your chats are used for model training"
        right={<Toggle label="Allow chats to improve the model" initial />}
      />
      <Row
        title="Location"
        hint={
          <>
            When enabled, your location helps ChatGPT provide more relevant information, like local recommendations, news, and
            weather. <span style={{ color: "rgb(205,205,205)", textDecoration: "underline", cursor: "pointer" }}>Learn more</span>
          </>
        }
        right={<Button onClick={() => {
          setLocMsg('');
          if (!window.isSecureContext) { setLocMsg('Location must be enabled from the HTTPS page.'); return; }
          try {
            navigator.geolocation?.getCurrentPosition(() => {
              setLocOn(true);
              try { localStorage.setItem('settings:location', '1'); } catch {}
            }, (err) => setLocMsg(err.code === 1 ? 'Location permission was denied.' : 'Location could not be determined.'), { timeout: 8000 });
          } catch { setLocMsg('Location is not available in this browser.'); }
        }}>{locOn ? 'On' : 'Turn on'}</Button>}
      />
      {locMsg ? <p role="status" style={{ fontSize: 12, lineHeight: '16px', color: 'var(--c-muted)', paddingBottom: 8 }}>{locMsg}</p> : null}
      <LinkRow
        title="App access to contact information"
        hint="Review which apps can receive your contact information"
        onClick={() => onView?.('information-sharing')}
      />
      <LinkRow title="Archived chats" hint="Review or restore chats you’ve archived" onClick={() => { window.history.pushState({}, '', '/settings/archived-chats'); window.dispatchEvent(new PopStateEvent('popstate')); }} />
      <Row
        title="Archive all chats"
        hint="Move your chats to Archived chats so you can restore them later"
        right={<Button onClick={() => setModal('archive')}>Archive all</Button>}
      />
      <Row
        title="Delete all chats"
        hint="Permanently delete all your chats"
        right={<button type="button" onClick={() => setModal('delete')} style={{ height: 36, paddingInline: 16, borderRadius: 9999, background: "color(srgb 0.980392 0.258824 0.243137 / 0.16)", color: "rgb(255,103,100)", fontSize: 14 }}>Delete all</button>}
      />
      <Row
        title="Export data"
        hint="Request a copy of your chat history and account data"
        right={<Button onClick={() => void exportData()}>{exporting ? 'Exporting…' : 'Export'}</Button>}
      />
      {exportError ? <p role="status" style={{ marginTop: -4, fontSize: 13, color: '#ff9e9e' }}>Export failed: {exportError}</p> : null}
      <LinkRow title="Ads controls" hint="Review your ad preferences and activity" onClick={() => onView?.('ads')} />
      <Row title="Cookie preferences" right={<Button onClick={() => setModal('cookie')}>Manage</Button>} />
      <LinkRow title="Marketing privacy" hint="Choose how your data can be used for marketing" onClick={() => onView?.('marketing-privacy')} />
      {modal === 'shared' ? (
        <Modal title="Shared links" width={680} height={800} onClose={() => setModal(null)}>
          <p style={{ fontSize: 14, lineHeight: '20px' }}>Anyone with a shared link can view the shared image, message, chat, or scheduled task. Deleting a shared link stops others from viewing that shared content. It does not delete your original content. <Link>Learn more</Link></p>
          {sharesLoading ? (
            <p style={{ marginTop: 16, fontSize: 14, color: 'var(--c-muted)' }}>Loading…</p>
          ) : sharesError ? (
            <p role="status" style={{ marginTop: 16, fontSize: 14, color: '#ff9e9e' }}>{sharesError}</p>
          ) : shares.length === 0 ? (
            <p style={{ marginTop: 16, fontSize: 14, color: 'var(--c-muted)' }}>You haven’t created any shared links yet.</p>
          ) : (
            <div style={{ marginTop: 16 }}>
              {shares.map((link) => {
                const url = `${location.origin}/s/${link.token}`;
                return (
                  <div key={link.token} className="flex items-center gap-3" style={{ paddingBlock: 12, borderTop: '1px solid var(--c-line)' }}>
                    <div className="min-w-0 flex-1">
                      <p style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{link.title}</p>
                      <p style={{ fontSize: 13, lineHeight: '18px', color: 'var(--c-muted)' }}>Shared {new Date(link.createdAt).toLocaleDateString()}</p>
                    </div>
                    <button type="button" onClick={() => { void copyText(url).then((ok) => { if (ok) { setCopied(link.token); window.setTimeout(() => setCopied(''), 1500); } }); }} style={{ height: 32, paddingInline: 12, borderRadius: 9999, border: '1px solid var(--c-line)', background: 'transparent', color: 'var(--c-text)', fontSize: 13 }}>
                      {copied === link.token ? 'Copied' : 'Copy link'}
                    </button>
                    <a href={url} target="_blank" rel="noopener" style={{ height: 32, paddingInline: 12, borderRadius: 9999, border: '1px solid var(--c-line)', display: 'inline-flex', alignItems: 'center', fontSize: 13 }}>Open</a>
                    <button type="button" onClick={() => void revoke(link.token)} style={{ height: 32, paddingInline: 12, borderRadius: 9999, border: 'none', background: 'color(srgb 0.98 0.26 0.24 / 0.16)', color: 'rgb(255,103,100)', fontSize: 13 }}>Delete</button>
                  </div>
                );
              })}
            </div>
          )}
        </Modal>
      ) : null}
      {modal === 'archive' ? (
        <Modal title="Archive all chats?" width={520} height={140} onClose={() => setModal(null)}>
          <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>You can manage archived chats from Data controls.</p>
          <div className="flex justify-end gap-2" style={{ marginTop: 8 }}><ModalButton onClick={() => setModal(null)}>Cancel</ModalButton><ModalButton primary onClick={() => { window.dispatchEvent(new CustomEvent('gpt5:archive-all')); setModal(null); }}>Archive all</ModalButton></div>
        </Modal>
      ) : null}
      {modal === 'cookie' ? (
        <Modal title="Cookie preferences" width={520} height={534} onClose={() => setModal(null)}>
          <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>Websites and apps use cookies and other identifiers to store and retrieve information on your device. Some of this information may be shared with third parties for different purposes. Use the tool below to manage your preferences. You can change them anytime. <Link>Learn more</Link></p>
          {[
            ['Strictly necessary', 'These cookies are required for the site to work and can’t be turned off. They support essential functions like security, user authentication, and customer support.', true],
            ['Analytics', 'These cookies help us understand how visitors use our site. They allow us to measure traffic and improve site performance.', false],
            ['Marketing measurement', 'These cookies help us measure the effectiveness of our marketing campaigns.', false],
            ['Personalized marketing', 'This helps us personalize and measure OpenAI’s own marketing on third-party platforms.', false],
          ].map(([t, h, locked]) => (
            <div key={String(t)} className="flex items-start gap-4 py-3" style={{ borderTop: '1px solid var(--c-line)' }}>
              <div className="min-w-0 flex-1">
                <p style={{ fontSize: 14, fontWeight: 500 }}>{t}</p>
                <p style={{ fontSize: 14, color: 'var(--c-muted)' }}>{h}</p>
              </div>
              <CookieToggle label={String(t)} locked={Boolean(locked)} />
            </div>
          ))}
        </Modal>
      ) : null}
      {modal === 'delete' ? (
        <Modal title="Delete all chats?" width={520} height={140} onClose={() => setModal(null)}>
          <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>This action cannot be undone.</p>
          <div className="flex justify-end gap-2" style={{ marginTop: 8 }}><ModalButton onClick={() => setModal(null)}>Cancel</ModalButton><ModalButton primary onClick={() => { window.dispatchEvent(new CustomEvent('gpt5:delete-all')); setModal(null); }}>Delete all</ModalButton></div>
        </Modal>
      ) : null}
    </div>
  );
}
