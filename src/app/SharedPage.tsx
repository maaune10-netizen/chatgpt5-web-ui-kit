import { Icon } from './Icon';
import { copyText } from '../lib/clipboard';
import { MessageRow } from './Message';
import { CHATGPT_WORDMARK } from '../lib/wordmark';
import { C } from '../lib/tokens';
import type { Message } from './store';

/**
 * صفحة قراءة فقط للرابط المشترك.
 * لا شريط جانبي ولا كومبوزر: المحادثة وحدها، كما في صفحة المشاركة العامة.
 */
export function SharedPage({
  title,
  messages,
  onHome,
}: {
  title: string;
  messages: Message[];
  onHome: () => void;
}) {
  return (
    <div className="min-h-full" style={{ background: C.body, color: C.text }}>
      <header className="sticky top-0 z-10 flex items-center justify-between px-4" style={{ height: 52, background: C.body, borderBottom: `1px solid ${C.line}` }}>
        <button type="button" onClick={onHome} aria-label="ChatGPT" className="flex items-center rounded-lg px-2 py-1 hover:bg-white/10" style={{ height: 36 }}>
          <span aria-hidden className="side-brand" style={{ display: 'block', width: 77.13, height: 18 }} dangerouslySetInnerHTML={{ __html: CHATGPT_WORDMARK }} />
        </button>
        <button type="button" onClick={onHome} className="rounded-full px-4 text-sm font-medium" style={{ height: 36, background: 'var(--c-text)', color: 'var(--c-body)' }}>
          Open ChatGPT
        </button>
      </header>

      <main className="mx-auto w-full px-5 pb-16" style={{ maxWidth: 768, paddingTop: 44 }}>
        <p style={{ fontSize: 12, lineHeight: '16px', color: C.muted }}>Shared conversation</p>
        <h1 style={{ marginTop: 4, fontSize: 24, lineHeight: '30px', fontWeight: 600, overflowWrap: 'anywhere' }}>{title || 'Untitled conversation'}</h1>
        <div style={{ marginTop: 20 }}>
          {messages.length === 0 ? (
            <p style={{ fontSize: 14, color: C.muted }}>This conversation has no messages.</p>
          ) : (
            messages.map((m) => (
              <MessageRow
                key={m.id}
                m={m}
                onCopy={() => { void copyText(m.content); }}
                onShare={() => { void copyText(location.href); }}
                onOpenImage={(src) => window.open(src, '_blank', 'noopener')}
              />
            ))
          )}
        </div>
      </main>

      <footer className="mx-auto flex w-full items-center justify-center gap-2 px-5 pb-8" style={{ maxWidth: 768, color: C.muted, fontSize: 12, lineHeight: '16px' }}>
        <Icon name="lock" size={12} />
        Anyone with this link can view this conversation.
      </footer>
    </div>
  );
}
