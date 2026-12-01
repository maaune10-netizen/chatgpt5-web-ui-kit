import { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon';
import { copyText } from '../lib/clipboard';
import { Markdown } from './Markdown';
import { C, FONT } from '../lib/tokens';
import type { Message } from './store';

/**
 * رسالة واحدة.
 *
 * وصف الأزرار في التصميم: نسخ · إعجاب · عدم إعجاب · مشاركة · إعادة · المزيد
 * ثم المصادر. وهذا ترتيبها هنا حرفيًا.
 */
export function MessageRow({
  m,
  onCopy,
  onShare,
  onRetry,
  onBranch,
  onOpenImage,
  onEdit,
  editing,
  onEditSave,
  onEditCancel,
  onFeedback,
  onVariant,
  onContinue,
}: {
  m: Message;
  onCopy: () => void;
  onShare: () => void;
  onRetry?: () => void;
  onBranch?: () => void;
  onOpenImage?: (src: string) => void;
  onEdit?: () => void;
  editing?: boolean;
  onEditSave?: (text: string) => void;
  onEditCancel?: () => void;
  onFeedback?: (v: 'up' | 'down') => void;
  onVariant?: (index: number) => void;
  onContinue?: () => void;
}) {
  const [vote, setVote] = useState<'up' | 'down' | null>(m.feedback ?? null);
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [fbOpen, setFbOpen] = useState(false);
  const [fbPos, setFbPos] = useState<{ left: number; top: number } | null>(null);
  const [morePos, setMorePos] = useState<{ left: number; top: number } | null>(null);
  const [editText, setEditText] = useState(m.content);
  const editRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => { if (editing) { setEditText(m.content); requestAnimationFrame(() => editRef.current?.focus()); } }, [editing, m.content]);
  useEffect(() => { setVote(m.feedback ?? null); }, [m.feedback]);
  const arabic = (m.content.match(/[\u0600-\u06FF]/g) || []).length;
  const latin = (m.content.match(/[A-Za-z]/g) || []).length;
  const rtl = arabic > 0 && arabic >= latin * 0.5;

  if (m.role === 'user') {
    return (
      <div data-message-author-role="user" data-message-id={m.id} className="group/row flex justify-end py-2">
        <div className="max-w-[75%]" style={editing ? { width: '75%' } : undefined}>
          {m.image && (
            <button type="button" onClick={() => onOpenImage?.(m.image!)} className="mb-2 block overflow-hidden rounded-2xl">
              <img src={m.image} alt="" style={{ maxWidth: 320, maxHeight: 240, objectFit: 'cover', display: 'block' }} />
            </button>
          )}
          {m.files && m.files.length > 0 && (
            <div className="mb-2 flex flex-wrap justify-end gap-2">
              {m.files.map((f) => (
                <a
                  key={f.id}
                  href={f.url}
                  target="_blank"
                  rel="noreferrer"
                  download={f.name}
                  className="flex min-w-0 items-center gap-2 hover:brightness-110"
                  style={{ height: 48, maxWidth: 260, paddingInline: '10px 12px', borderRadius: 12, background: 'var(--c-raised)', border: '1px solid var(--c-line)', color: C.text }}
                >
                  <Icon name="document" size={18} style={{ color: C.muted, flexShrink: 0 }} />
                  <span className="min-w-0">
                    <span className="block truncate" style={{ fontSize: 13, lineHeight: '17px' }}>{f.name}</span>
                    <span className="block" style={{ fontSize: 11, lineHeight: '15px', color: C.muted }}>{f.size < 1024 ? `${f.size} B` : `${(f.size / 1024).toFixed(f.size < 10240 ? 1 : 0)} KB`}</span>
                  </span>
                </a>
              ))}
            </div>
          )}
          {editing ? (
            <div className="flex flex-col gap-2" style={{ width: '100%', minWidth: 280 }}>
              <textarea
                ref={editRef}
                aria-label="Edit message"
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') { e.preventDefault(); onEditCancel?.(); }
                  if (e.key === 'Enter' && !e.shiftKey && editText.trim()) { e.preventDefault(); onEditSave?.(editText); }
                }}
                rows={1}
                className="w-full resize-none outline-none"
                style={{ background: 'var(--c-user-bubble)', borderRadius: 22, padding: '10px 16px', fontSize: 16, lineHeight: '26px', color: 'var(--c-bubble-text)', boxShadow: '0 0 0 1px var(--c-line)' }}
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={onEditCancel} style={{ height: 32, paddingInline: 12, borderRadius: 9999, fontSize: 13, background: 'var(--c-raised)', color: C.text }}>Cancel</button>
                <button type="button" disabled={!editText.trim()} onClick={() => onEditSave?.(editText)} aria-label="Send edited message" style={{ height: 32, width: 32, borderRadius: 9999, background: editText.trim() ? 'var(--c-text)' : 'var(--c-raised)', color: editText.trim() ? 'var(--c-body)' : C.dim, opacity: editText.trim() ? 1 : 0.5 }}>↑</button>
              </div>
            </div>
          ) : m.content ? <div
            className="px-4"
            dir="auto"
            style={{ background: 'var(--c-user-bubble)', borderRadius: 22, paddingBlock: 10, fontSize: 16, lineHeight: '26px', color: 'var(--c-bubble-text)', whiteSpace: 'pre-wrap' }}
          >
            {m.content}
          </div> : null}
          {!editing && <div className="mt-1 flex justify-end gap-1 opacity-0 transition-opacity group-hover/row:opacity-100 focus-within:opacity-100">
            <button type="button" aria-label="Copy message" onClick={() => { void copyText(m.content).then((ok) => { if (ok) { setCopied(true); window.setTimeout(() => setCopied(false), 1400); } }); }} className="grid h-7 w-7 place-items-center rounded-md hover:bg-white/10" style={{ color: copied ? 'rgb(74,222,128)' : C.muted }}>
              <Icon name="copy" size={16} />
            </button>
            {onEdit ? <button type="button" aria-label="Edit message" onClick={onEdit} className="grid h-7 w-7 place-items-center rounded-md hover:bg-white/10" style={{ color: C.muted }}><Icon name="edit" size={16} /></button> : null}
          </div>}
        </div>
      </div>
    );
  }

  return (
    <div data-message-author-role="assistant" data-message-id={m.id} className="group/row py-5" style={{ color: C.text }}>
      {/* التفكير — مطويّ، فالتفكير ليس جوابًا */}
      {m.reasoning ? <Reasoning text={m.reasoning} live={m.streaming} /> : null}

      {m.error ? (
        <div className="my-2 rounded-xl px-4 py-3" style={{ background: 'color-mix(in srgb, var(--c-danger) 10%, transparent)', border: '1px solid color-mix(in srgb, var(--c-danger) 30%, transparent)' }} title={m.error}>
          <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-text)' }}>Something went wrong while generating a response.</p>
          <p style={{ marginTop: 2, fontSize: 12, lineHeight: '16px', color: 'var(--c-muted)', overflowWrap: 'anywhere' }}>{m.error}</p>
          {!m.errorKind && onRetry ? (
            <button type="button" onClick={onRetry} className="mt-2 rounded-full px-3 font-medium" style={{ height: 30, fontSize: 13, background: 'var(--c-active)', color: 'var(--c-text)' }}>
              Try again
            </button>
          ) : null}
        </div>
      ) : (
        <>
          {m.streaming && !m.content ? <Typing /> : m.content ? (
            <div dir={rtl ? 'rtl' : 'auto'} style={{ textAlign: rtl ? 'right' : undefined }}><Markdown text={m.content} /></div>
          ) : null}
          {m.image && (
            <button type="button" onClick={() => onOpenImage?.(m.image!)} className="my-2 block overflow-hidden rounded-2xl" aria-label="Open generated image">
              <img src={m.image} alt="Generated image" style={{ maxWidth: 320, maxHeight: 320, objectFit: 'cover', display: 'block' }} />
            </button>
          )}
        </>
      )}

      {m.variants && m.variants.length > 1 ? (
        <div className="mt-1 flex items-center gap-1" style={{ color: C.muted }} aria-label="Response versions">
          <button type="button" aria-label="Previous response" disabled={(m.variantIndex ?? 0) <= 0} onClick={() => onVariant?.((m.variantIndex ?? 0) - 1)} className="grid h-7 w-7 place-items-center rounded-md hover:bg-white/10 disabled:opacity-30">
            <Icon name="chevronLeft" size={16} />
          </button>
          <span style={{ fontSize: 12, minWidth: 30, textAlign: 'center' }}>{(m.variantIndex ?? 0) + 1}/{m.variants.length}</span>
          <button type="button" aria-label="Next response" disabled={(m.variantIndex ?? 0) >= m.variants.length - 1} onClick={() => onVariant?.((m.variantIndex ?? 0) + 1)} className="grid h-7 w-7 place-items-center rounded-md hover:bg-white/10 disabled:opacity-30">
            <Icon name="chevronRight" size={16} />
          </button>
        </div>
      ) : null}

      {m.citations && m.citations.length > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span style={{ fontSize: 12, color: C.muted }}>Sources</span>
          {m.citations.map((c, i) => (
            <a
              key={i}
              href={c.url || '#'}
              target="_blank"
              rel="noreferrer"
              title={c.title}
              className="grid h-6 w-6 place-items-center rounded-full text-[10px] font-medium hover:brightness-110"
              style={{ background: 'var(--c-pill)', color: C.muted }}
            >
              {i + 1}
            </a>
          ))}
        </div>
      )}

      {/* صفّ الأزرار — لا يظهر أثناء البثّ */}
      {!m.streaming && !m.error && (
        <div className="mt-2 flex items-center" style={{ color: C.muted }}>
          <Action
            name="copy"
            sprite="codex-icon-clipboard-light-20"
            label={copied ? 'Copied' : 'Copy'}
            onClick={() => {
              void copyText(m.content).then((ok) => {
                if (ok) { setCopied(true); window.setTimeout(() => setCopied(false), 1400); }
              });
              onCopy();
            }}
          />
          <Action
            name="thumbsUp"
            sprite="codex-icon-thumb-up-light-20"
            label="Feedback"
            active={vote !== null}
            onClick={(e) => {
              const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
              setFbPos({ left: Math.min(r.left, window.innerWidth - 171), top: r.bottom + 5 });
              setFbOpen((v) => !v);
            }}
          />
          {fbOpen && fbPos && (
            <>
              <div className="fixed inset-0 z-[190]" onClick={() => setFbOpen(false)} />
              <div role="menu" className="fixed z-[191] rounded-xl p-1" style={{ left: fbPos.left, top: fbPos.top, width: 159, background: 'var(--c-menu-solid)', boxShadow: '0 12px 32px rgba(0,0,0,0.45)' }}>
                {[['up', 'Good response'], ['down', 'Bad response']].map(([v, label]) => (
                  <button key={v} type="button" role="menuitem" onClick={() => { setVote(v as 'up' | 'down'); setFbOpen(false); onFeedback?.(v as 'up' | 'down'); }} className="flex w-full items-center rounded-lg px-2.5 text-start hover:bg-white/10" style={{ height: 40, fontSize: 14 }}>
                    {label}
                    {vote === v ? <span style={{ marginInlineStart: 'auto' }}>✓</span> : null}
                  </button>
                ))}
              </div>
            </>
          )}
          <Action
            name="speaker"
            sprite="codex-icon-speaker-sound-wave-2-light-20"
            label={speaking ? 'Stop reading' : 'Read aloud'}
            active={speaking}
            onClick={() => {
              try {
                if (speaking) { speechSynthesis.cancel(); setSpeaking(false); return; }
                const u = new SpeechSynthesisUtterance(m.content);
                u.onend = () => setSpeaking(false);
                u.onerror = () => setSpeaking(false);
                speechSynthesis.cancel();
                setSpeaking(true);
                speechSynthesis.speak(u);
              } catch { setSpeaking(false); }
            }}
          />
          <Action name="share" sprite="codex-icon-square-and-arrow-up-right-light-16" label="Share" onClick={onShare} />
          <Action
            name="overflow"
            sprite="codex-icon-ellipsis-horizontal-light-20"
            label="More actions"
            onClick={(e) => {
              const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
              setMorePos({ left: Math.min(r.left, window.innerWidth - 194), top: r.bottom + 5 });
              setMoreOpen((v) => !v);
            }}
          />
          {moreOpen && morePos && (
            <>
              <div className="fixed inset-0 z-[190]" onClick={() => setMoreOpen(false)} />
              <div role="menu" className="fixed z-[191] overflow-hidden rounded-xl p-1" style={{ left: morePos.left, top: morePos.top, width: 182, background: 'var(--c-menu-solid)', boxShadow: '0 12px 32px rgba(0,0,0,0.45)' }}>
                <p style={{ height: 56, display: 'flex', alignItems: 'center', paddingInline: 10, fontSize: 12, lineHeight: '16px', color: 'var(--c-muted)' }}>
                  {new Date(m.createdAt).toLocaleString(undefined, { weekday: 'long', hour: 'numeric', minute: '2-digit' })}
                </p>
                <button type="button" role="menuitem" onClick={() => { setMoreOpen(false); onRetry?.(); }} className="flex w-full items-center rounded-lg px-2.5 text-start hover:bg-white/10" style={{ height: 36, fontSize: 14 }}>Retry</button>
                <button type="button" role="menuitem" onClick={() => { setMoreOpen(false); onBranch?.(); }} className="flex w-full items-center rounded-lg px-2.5 text-start hover:bg-white/10" style={{ height: 36, fontSize: 14 }}>Branch in new chat</button>
              </div>
            </>
          )}
        </div>
      )}

      {m.stopped && (
        <div className="mt-1 flex items-center gap-2" style={{ fontSize: 12, color: 'var(--c-muted)' }}>
          <span>Stopped</span>
          {onContinue && m.content.trim() ? (
            <button type="button" onClick={onContinue} className="rounded-full px-2 py-0.5 hover:bg-white/10" style={{ fontSize: 12, color: 'var(--c-link)' }}>
              Continue generating
            </button>
          ) : null}
        </div>
      )}

    </div>
  );
}

function Action({
  name,
  label,
  onClick,
  active,
  sprite,
}: {
  name: string;
  sprite?: string;
  label: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active === undefined ? undefined : active}
      onClick={onClick}
      className="grid h-7 w-7 place-items-center rounded-lg transition-colors hover:bg-white/10"
      /* التصويت المُختار يُلوَّن بدل فلتر على الرمز */
      style={{ color: active ? 'var(--c-link)' : 'inherit' }}
    >
      {sprite ? (
        <svg width={20} height={20} viewBox="0 0 20 20" fill="currentColor" aria-hidden style={{ opacity: active ? 1 : 0.85 }}>
          <use href={`/home-icons.svg#${sprite}`} />
        </svg>
      ) : (
        <Icon name={name} size={18} style={{ opacity: active ? 1 : 0.7 }} />
      )}
    </button>
  );
}

/** مؤشر الكتابة — ثلاث نقاط نابضة */
function Typing() {
  return (
    <div className="flex items-center gap-1 py-2" aria-label="Thinking">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="inline-block rounded-full"
          style={{
            width: 6,
            height: 6,
            background: C.muted,
            animation: `gpt5dot 1.2s ${i * 0.15}s infinite ease-in-out`,
          }}
        />
      ))}
      <style>{`@keyframes gpt5dot{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}`}</style>
    </div>
  );
}

/** التفكير — مطويّ افتراضيًا، ويُفتح أثناء البثّ مرة واحدة */
function Reasoning({ text, live }: { text: string; live?: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mb-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-lg px-2 py-1 text-start hover:bg-white/[0.06]"
        style={{ fontSize: 13, color: C.muted }}
      >
        <Icon name="think" size={16} />
        <span>{live ? 'Thinking…' : 'Thought process'}</span>
        <Icon name={open ? 'chevronDown' : 'arrowRight'} size={14} />
      </button>
      {open && (
        <pre
          className="mt-1 max-h-64 overflow-y-auto whitespace-pre-wrap rounded-lg px-3 py-2"
          style={{ fontFamily: FONT.sans, fontSize: 13, lineHeight: '19px', color: C.dim, background: 'var(--c-subtle)' }}
        >
          {text}
        </pre>
      )}
    </div>
  );
}
