import { useEffect, useRef, useState } from 'react';
import { LiveIcon } from './LiveIcon';
import { Icon } from './Icon';
import { Tip } from './ui';
import { C, FONT, INPUT_SHADOW, L } from '../lib/tokens';
import type { LibraryItem } from './store';
import { secureVoiceUrl, speechLanguage } from '../lib/speech';

/**
 * حدّ ما يُحوَّل إلى مرفق. أعلاه لا يدخل الصندوق.
 *
 * والقيمة اختيار: طويلة بما يكفي ألّا تتحوّل فقرة عادية إلى مرفق، وقصيرة
 * بما يكفي ألّا يبتلع نصٌّ ضخم الصندوق. وChatGPT يحوّل عند حدٍّ قريب من هذا.
 */
const LONG_PASTE = 1000;

/**
 * صندوق الإدخال — 768x56 بنصف قطر 28، من Prompt Input Field.
 *
 * ويكبر مع النص بدل أن يُمرَّر داخليًا، كما في ChatGPT.
 */

export function Composer({
  value,
  onChange,
  onSend,
  onStop,
  streaming,
  disabled,
  placeholder = 'Ask ChatGPT',
  onAttach,
  onAttachText,
  onPasteImage,
  pendingImage,
  pendingFiles,
  onClearPending,
  onClearFile,
  tall,
  showDisclaimer = true,
  thinking,
  onThinking,
  variant = 'thread',
  tool = null,
  onTool,
  onSketch,
}: {
  value: string;
  onChange: (v: string) => void;
  onSend: (text?: string) => void;
  onStop: () => void;
  streaming: boolean;
  disabled?: boolean;
  placeholder?: string;
  onAttach?: (files: File[]) => void;
  /**
   * نصّ طويل لُصق — يُبلَّغ ليُحفظ في «Files» بالمكتبة.
   * وكان يبقى في الصندوق وحده ولا يُسجَّل في أيّ مكان.
   */
  onAttachText?: (text: string) => void;
  onPasteImage?: (dataUrl: string) => void;
  pendingImage?: string | null;
  pendingFiles?: LibraryItem[];
  onClearPending?: () => void;
  onClearFile?: (id: string) => void;
  /** الوضع غير المسجَّل: 768x102 لا 56 — من New Chat - Logged Out */
  tall?: boolean;
  showDisclaimer?: boolean;
  /** جهد التفكير الحالي — يُعرض في مفتاح `Think` */
  thinking?: 'auto' | 'off' | 'low' | 'high' | 'max';
  onThinking?: (v: 'auto' | 'off' | 'low' | 'high' | 'max') => void;
  variant?: 'home' | 'thread';
  tool?: 'image' | 'search' | 'deep' | null;
  onTool?: (v: 'image' | 'search' | 'deep' | null) => void;
  onSketch?: () => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const [dictating, setDictating] = useState(false);
  const [dictError, setDictError] = useState('');
  const [interim, setInterim] = useState('');
  const dictationBaseRef = useRef('');
  const [plusQuery, setPlusQuery] = useState('');
  const [plusOpen, setPlusOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const dictRef = useRef<{ stop: () => void } | null>(null);
  const valueRef = useRef(value);
  valueRef.current = value;
  const dictatingRef = useRef(false);
  dictatingRef.current = dictating;
  /*
   * النصّ الطويل الملصوق لا يدخل الصندوق بل يصير «مرفقًا» فوقه.
   *
   * وهذا ما يفعله ChatGPT فعلًا — مقروء من لقطة المستخدم:
   *   ┌──────────────────────────────┐
   *   │ ...s for a tea shop $  [📄][×]│
   *   │ إظهار في حقل النص ›           │
   *   └──────────────────────────────┘
   * ومربّع الكتابة يبقى فارغًا.
   *
   * وفائدته أنّ الصندوق لا يتضخّم بآلاف الأسطر، ويبقى النصّ ظاهرًا كمرفق
   * يُحذف أو يُعاد إلى الحقل بضغطة.
   */
  const [longText, setLongText] = useState<string | null>(null);

  useEffect(() => {
    if (!dictating) {
      dictRef.current?.stop();
      dictRef.current = null;
      return;
    }
    if (!window.isSecureContext) {
      setDictError('Microphone needs a secure page (HTTPS).');
      setDictating(false);
      return;
    }
    const w = window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) {
      setDictError('Dictation is not supported in this browser. Use Chrome or Edge.');
      setDictating(false);
      return;
    }
    let alive = true;
    let rec: any = null;
    let restart: number | null = null;
    const start = () => {
      if (!alive) return;
      const base = valueRef.current;
      rec = new SR();
      rec.lang = speechLanguage();
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (e: any) => {
        let text = '';
        for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript;
        setInterim(text);
        onChange(base ? `${base} ${text}` : text);
      };
      rec.onerror = (e: any) => {
        if (!alive) return;
        const code = e?.error;
        if (code === 'not-allowed') setDictError('Microphone permission was denied.');
        else if (code === 'audio-capture') setDictError('No microphone was found.');
        else if (code === 'network') setDictError('Speech recognition needs a network connection.');
        else if (code === 'service-not-allowed') setDictError('Speech recognition is blocked by the browser.');
        if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture') setDictating(false);
      };
      rec.onend = () => {
        if (alive && dictatingRef.current) restart = window.setTimeout(start, 250);
      };
      rec.onstart = () => { if (alive) setDictError(''); };
      try { rec.start(); } catch { if (alive) { setDictError('Could not start the microphone.'); setDictating(false); } }
    };
    start();
    dictRef.current = { stop: () => { alive = false; if (restart) window.clearTimeout(restart); try { rec?.stop(); } catch {} } };
    return () => { alive = false; if (restart) window.clearTimeout(restart); try { rec?.stop(); } catch {} };
  }, [dictating]);

  const stopDictation = () => { setDictating(false); setInterim(''); };
  const cancelDictation = () => { onChange(dictationBaseRef.current); setDictating(false); setInterim(''); setDictError(''); };
  const startDictation = () => {
    setDictError('');
    if (!window.isSecureContext) {
      setDictError('Microphone needs a secure page (HTTPS).');
      return;
    }
    const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
    if (!(w.SpeechRecognition || w.webkitSpeechRecognition)) {
      setDictError('Dictation is not supported in this browser. Use Chrome or Edge.');
      return;
    }
    dictationBaseRef.current = value;
    setInterim('');
    setDictating(true);
  };

  /* اختصار الإملاء المختار من الإعدادات — يعمل داخل صندوق الكتابة. */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      let sc = 'Off';
      try { sc = localStorage.getItem('settings:dictateShortcut') || 'Off'; } catch {}
      if (e.key === 'Escape' && dictating) { setDictating(false); return; }
      const toggleFromShortcut = () => {
        if (!dictating) dictationBaseRef.current = valueRef.current;
        setDictating((v) => !v);
      };
      if (sc === 'Ctrl+Shift+D' && (e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        toggleFromShortcut();
      } else if (sc === 'Caps Lock' && e.key === 'CapsLock') {
        toggleFromShortcut();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dictating]);

  useEffect(() => {
    if (!plusOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPlusOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [plusOpen]);

  /* يكبر حتى 200px ثم يُمرَّر */
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(200, Math.max(tall ? 78 : 26, el.scrollHeight)) + 'px';
  }, [value, tall]);

  /* المرفق النصّي يُرسل مع ما في الصندوق، والمرفق وحده يكفي للإرسال */
  const outgoing = [longText, value].filter((x) => x && x.trim()).join('\n\n');
  const canSend = (outgoing.trim().length > 0 || !!pendingImage || !!pendingFiles?.length) && !streaming && !disabled;

  return (
    <div ref={boxRef} className="composer-root composer-width mx-auto w-full" data-variant={variant} data-dictating={dictating} style={{ position: 'relative' }}
      onDragOver={(e) => { if (e.dataTransfer?.types.includes('Files')) { e.preventDefault(); setDragging(true); } }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); const files = Array.from(e.dataTransfer?.files || []); if (files.length) onAttach?.(files); }}
    >
      {showDisclaimer && (
        <p className="text-center" style={{ fontSize: 12, lineHeight: '16px', color: C.muted, padding: '0 16px 8px' }}>
          ChatGPT can make mistakes. Check important info.
        </p>
      )}
      {dragging && (
        <div className="absolute inset-0 z-[5] grid place-items-center rounded-[26px]" style={{ border: '2px dashed rgba(255,255,255,0.35)', background: 'rgba(27,27,27,0.92)' }}>
          <span style={{ fontSize: 16, color: 'var(--c-text)' }}>Drop files to attach</span>
        </div>
      )}
      {pendingImage ? (
        <div style={{ display: 'flex', gap: 8, marginBottom: 8, paddingInline: 4 }}>
          <div style={{ position: 'relative', width: 64, height: 64 }}>
            <img src={pendingImage} alt="Attachment preview" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 12, display: 'block' }} />
            <button type="button" aria-label="Remove attachment" onClick={onClearPending} className="grid h-6 w-6 place-items-center rounded-full" style={{ position: 'absolute', top: -6, insetInlineEnd: -6, background: 'var(--c-menu-solid)', border: '1px solid var(--c-line)', color: 'var(--c-text)' }}>
              <Icon name="close" size={12} />
            </button>
          </div>
        </div>
      ) : null}
      {pendingFiles && pendingFiles.length > 0 ? (
        <div className="flex flex-wrap gap-2" style={{ marginBottom: 8, paddingInline: 4 }}>
          {pendingFiles.map((f) => (
            <div
              key={f.id}
              className="flex min-w-0 items-center gap-2"
              style={{ height: 48, maxWidth: 260, paddingInline: '10px 6px', borderRadius: 12, background: C.raised, border: `1px solid ${C.line}` }}
            >
              <Icon name="document" size={18} style={{ color: C.muted, flexShrink: 0 }} />
              <span className="min-w-0 flex-1">
                <span className="block truncate" style={{ fontSize: 13, lineHeight: '17px', color: C.text }}>{f.name}</span>
                <span className="block" style={{ fontSize: 11, lineHeight: '15px', color: C.muted }}>{f.size < 1024 ? `${f.size} B` : `${(f.size / 1024).toFixed(f.size < 10240 ? 1 : 0)} KB`}</span>
              </span>
              <button type="button" aria-label={`Remove ${f.name}`} onClick={() => onClearFile?.(f.id)} className="grid h-6 w-6 shrink-0 place-items-center rounded-full hover:bg-white/10" style={{ color: C.muted }}>
                <Icon name="close" size={12} />
              </button>
            </div>
          ))}
        </div>
      ) : null}
      <div
        className="composer-box flex flex-col px-2 transition-shadow"
        style={{
          background: C.input,
          borderRadius: L.inputRadius,
          /*
           * `minHeight` لا `height`.
           *
           * كان الارتفاع ثابتًا ٥٦ ومربّع الكتابة يكبر حتى ٢٠٠ — فالنصّ الطويل
           * يتجاوز الحاوية **فيُقطع**. وقياس: نصّ يحتاج ١٣٦px وحاويته ٥٦،
           * أي ٨٠ بكسل من النصّ مختفية بلا تمرير.
           *
           * والتصميم محفوظ: ٥٦ حين يكون فارغًا (٧٦٨x٥٦)، و١٠٢ لغير المسجَّل
           * (٧٦٨x١٠٢) — وهي حدود دنيا لا سقوف.
           */
          minHeight: tall ? 102 : L.inputH,
          /*
           * حشو رأسيّ ٨ في الوضع العاديّ: ٨ + ٤٠ + ٨ = ٥٦، فيبقى التصميم كما هو.
           * ووجود الحشو هو ما يجعل الأزرار تلتصق بالأسفل لا بالحدّ نفسه.
           */
          /*
           * مقيس: حشو ٨ · زرّ `+` 36×36 @(700.5,269.23) · ٨+٣٦+٨ = ٥٢.
           * والنصّ عند ١٣ من الأعلى لأنّه موسَّط في الـ36 لا في الـ52.
           */
          paddingTop: 8,
          paddingBottom: 8,
          boxShadow: focused ? INPUT_SHADOW + ', 0 0 0 1px var(--c-line)' : INPUT_SHADOW,
        }}
      >
        {/* المرفق النصّي — فوق الصندوق، كما في اللقطة */}
        {longText && (
          <div className="flex justify-end pt-2">
            <div
              className="relative max-w-[60%] rounded-2xl px-3 py-2 pe-10"
              style={{ background: C.raised, border: `1px solid ${C.line}` }}
            >
              <button
                type="button"
                title="Remove"
                aria-label="Remove attachment"
                onClick={() => setLongText(null)}
                className="absolute end-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full"
                style={{ background: 'var(--c-active)' }}
              >
                <Icon name="close" size={12} />
              </button>
              <div className="flex items-center gap-2">
                <Icon name="document" size={18} style={{ color: C.muted, flexShrink: 0 }} />
                <span
                  dir="auto"
                  className="truncate"
                  style={{ fontSize: 13, color: C.text, maxWidth: 220 }}
                >
                  {'…' + longText.replace(/\s+/g, ' ').trim().slice(-40)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  onChange(value.trim() ? longText + '\n\n' + value : longText);
                  setLongText(null);
                  ref.current?.focus();
                }}
                className="mt-0.5 flex items-center gap-1 hover:underline"
                style={{ fontSize: 12, color: C.muted }}
              >
                Show in text field
                <Icon name="chevronRight" size={12} />
              </button>
            </div>
          </div>
        )}

        {/*
          الإملاء: موجة حيّة مكان النصّ — "صوت يعلو وينزل" كما في الموقع.
          والملفّ لم يلتقطها (تطلب إذن الميكروفون)، فهذه **من وصف المستخدم**
          لا من قياس — ويُقال ذلك صراحةً.
        */}
        {/*
          الإملاء — من cap2 لا من وصف:
            • الزرّ يصير «Cancel dictation»  (نقرة مسجَّلة)
            • الحركة دوران `spin` بمدّة 2000ms linear  (motion مسجَّل)
          ولم تُسجَّل «موجة أعمدة» — فالتي بنيتها من الوصف كانت اختراعًا.
        */}
        {dictError ? (
          <div role="status" style={{ display: 'flex', alignItems: 'center', gap: 8, paddingInline: 10, paddingBottom: 6, fontSize: 12, lineHeight: '16px', color: 'rgb(255, 158, 158)' }}>
            <span>{dictError}</span>
            {!window.isSecureContext ? (
              <a href={secureVoiceUrl()} style={{ color: 'rgb(99,168,248)', textDecoration: 'underline', whiteSpace: 'nowrap' }}>Open secure page</a>
            ) : null}
          </div>
        ) : null}

        {tool ? (
          <div className="flex pb-1.5 pt-0.5">
            <span className="flex items-center gap-1.5 rounded-full px-2.5" style={{ height: 28, background: 'var(--c-active)', fontSize: 13, color: C.text }}>
              <Icon name={tool === 'image' ? 'image' : tool === 'search' ? 'globe' : 'research'} size={15} />
              {tool === 'image' ? 'Create image' : tool === 'search' ? 'Web search' : 'Deep research'}
              <button type="button" aria-label={`Remove ${tool === 'image' ? 'Create image' : tool === 'search' ? 'Web search' : 'Deep research'} tool`} onClick={() => onTool?.(null)} className="grid h-4 w-4 place-items-center rounded-full hover:bg-white/15">
                <Icon name="close" size={12} />
              </button>
            </span>
          </div>
        ) : null}
        <div className="composer-row flex items-end gap-2">
        {!dictating && <button
          type="button"
          title="Add photos & files"
          aria-label="Add files and more"
          aria-expanded={plusOpen}
          onClick={() => setPlusOpen((v) => !v)}
          className="composer-plus grid h-9 w-9 shrink-0 place-items-center self-center rounded-full hover:bg-white/10"
          style={{ color: C.text }}
        >
          <LiveIcon name="plus" size={20} />
        </button>}
        {plusOpen && (
          <>
            <div className="fixed inset-0 z-[70]" onClick={() => setPlusOpen(false)} />
            <div
              className="absolute z-[71] overflow-y-auto"
              style={{
                left: 8,
                width: 'calc(100% - 18px)',
                ...(boxRef.current && boxRef.current.getBoundingClientRect().top > window.innerHeight - 430 ? { bottom: 'calc(100% + 13px)' } : { top: 'calc(100% + 13px)' }),
                maxHeight: 360,
                background: 'var(--c-menu-solid)',
                borderRadius: 20,
                padding: 4,
                boxShadow: 'inset 0 0 1px 1px rgba(255,255,255,0.10), 0 12px 32px rgba(0,0,0,0.45)',
              }}
              role="menu"
            >
              {[
                ['photo', 'Add photos & files', 'Upload from computer', () => fileRef.current?.click()],
                ['folder', 'Add from library', 'Browse and search your files', () => window.dispatchEvent(new CustomEvent('gpt5:library'))],
                ['image', 'Create image', 'Visualize anything', () => (onTool ? onTool('image') : onChange('Create an image of '))],
                ['globe', 'Web search', 'Find real-time news and info', () => (onTool ? onTool('search') : onChange('Search the web for '))],
                ['folderOpen', 'Work in a project', 'Start a chat in a project', () => window.dispatchEvent(new CustomEvent('gpt5:project'))],
                ['research', 'Deep research', 'Get a detailed report', () => (onTool ? onTool('deep') : onChange('Do deep research on '))],
                ['sketch', 'Sketch', 'Draw and attach an image', () => (onSketch ? onSketch() : onChange('Draw '))],
                ['brain2', 'Thinking', thinking === 'high' || thinking === 'max' ? 'Selected' : 'Get a smarter answer', () => onThinking?.(thinking === 'high' || thinking === 'max' ? 'auto' : 'high')],
                ['plugins', 'OpenAI Platform', 'Manage OpenAI API keys and view organization billing and API usage.', () => window.open('https://platform.openai.com', '_blank', 'noopener')],
              ].filter(([, title, desc]) => !plusQuery.trim() || `${title} ${desc}`.toLowerCase().includes(plusQuery.trim().toLowerCase())).map(([icon, title, desc, run]) => (
                <button
                  key={title as string}
                  type="button"
                  role="menuitem"
                  onClick={() => { setPlusOpen(false); setPlusQuery(''); (run as () => void)(); }}
                  className="flex w-full items-center gap-2 rounded-xl px-2 text-start transition-colors hover:bg-white/10"
                  style={{ height: 36, fontSize: 14, lineHeight: '20px', color: C.text }}
                >
                  <span style={{ width: 20, height: 20, display: 'grid', placeItems: 'center', color: C.text }}>
                    {icon === 'brain2' ? <LiveIcon name="brain" size={20} /> : <MenuGlyph name={icon as string} />}
                  </span>
                  <span style={{ whiteSpace: 'nowrap' }}>{title as string}</span>
                  <span style={{ color: C.muted, fontSize: 12, lineHeight: '16px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{desc as string}</span>
                </button>
              ))}
              <div className="px-2 pb-2 pt-1">
                <input value={plusQuery} onChange={(e) => setPlusQuery(e.target.value)} placeholder="Type to search plugins" aria-label="Type to search plugins" style={{ width: '100%', height: 36, borderRadius: 12, background: 'rgb(48,48,48)', border: '1px solid rgba(255,255,255,0.08)', paddingInline: 12, fontSize: 14, outline: 'none' }} />
              </div>
            </div>
          </>
        )}
        <input
          ref={fileRef}
          type="file"
          multiple
          hidden
          onChange={(e) => {
            const files = Array.from(e.target.files || []);
            if (files.length) onAttach?.(files);
            e.target.value = '';
          }}
        />

        {dictating && (
          <button type="button" title="Cancel dictation" aria-label="Cancel dictation" onClick={cancelDictation}
            className="grid h-9 w-9 shrink-0 place-items-center self-center rounded-full hover:bg-white/10">
            <Icon name="close" size={20} />
          </button>
        )}
        <textarea
          ref={ref}
          aria-label="Message ChatGPT"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(e) => {
            if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
            let mode = 'Enter';
            try { mode = localStorage.getItem('settings:select:Send message') || 'Enter'; } catch {}
            const useCtrl = mode.startsWith('^');
            const wantsSend = useCtrl ? (e.ctrlKey || e.metaKey) : !e.shiftKey;
            if (!wantsSend) return;
            e.preventDefault();
            if (canSend) {
              onSend(outgoing);
              setLongText(null);
            }
          }}
          onPaste={(e) => {
            const img = Array.from(e.clipboardData?.items || []).find((i) => i.type.startsWith('image/'));
            if (img) {
              const f = img.getAsFile();
              if (f) {
                const r = new FileReader();
                r.onload = () => onPasteImage?.(String(r.result));
                r.readAsDataURL(f);
                return;
              }
            }
            /* نصّ طويل → مرفق لا محتوى صندوق */
            const text = e.clipboardData.getData('text');
            if (text.length > LONG_PASTE) {
              e.preventDefault();
              setLongText(text);
              onChange('');
              onAttachText?.(text);
            }
          }}
          rows={1}
          placeholder={placeholder}
          /*
           * `maxHeight` هنا يطابق سقف الكبر في `useEffect` (٢٠٠) فيتحوّل
           * إلى تمرير داخلي بدل أن يدفع الصفحة.
           */
          className="composer-input flex-1 resize-none overflow-y-auto bg-transparent py-0 outline-none placeholder:text-[var(--c-placeholder)]"
          style={{
            fontFamily: FONT.sans,
            fontSize: 16,
            /* مقيس من dump-all: 16/26 لا 16/24 */
            lineHeight: '26px',
            color: C.text,
            /* حشو رأسيّ صفر: الحشو على الحاوية (١٣)، لا على الحقل — وإلا صار ٤٢ */
            minHeight: 26,
            maxHeight: 200,
            alignSelf: 'center',
          }}
          disabled={disabled}
        />

        {dictating ? (
          <div className="flex min-w-0 flex-1 items-center justify-center overflow-hidden gap-[2px]" aria-hidden>
            {Array.from({ length: 140 }, (_, i) => (
              <span
                key={i}
                style={{
                  width: 2,
                  height: 6 + ((i * 7) % 12),
                  flex: '0 0 auto',
                  borderRadius: 1,
                  background: 'rgba(237,237,237,0.58)',
                  transformOrigin: 'center',
                  animation: `dictationBar ${760 + (i % 5) * 70}ms ease-in-out ${(i % 13) * 55}ms infinite`,
                }}
              />
            ))}
            <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>{interim || 'Listening'}</span>
          </div>
        ) : null}

        <div className="composer-model relative shrink-0 items-center">
          <button type="button" aria-label="Select thinking effort" aria-haspopup="listbox" aria-expanded={modelOpen}
            onClick={() => setModelOpen((v) => !v)}
            className="flex h-9 items-center gap-1 rounded-full px-2 transition-colors hover:bg-white/10"
            style={{ fontSize: 16, lineHeight: '26px', color: C.text }}>
            {thinking === 'off' ? 'Instant' : thinking === 'high' || thinking === 'max' ? 'Thinking' : 'Auto'}
            <Icon name="chevronDown" size={14} style={{ color: C.muted }} />
          </button>
          {modelOpen ? (
            <>
              <div className="fixed inset-0 z-[70]" onClick={() => setModelOpen(false)} />
              <div role="listbox" aria-label="Thinking effort" className="absolute bottom-11 end-0 z-[71] w-40 rounded-xl p-1"
                style={{ background: 'var(--c-menu-solid)', boxShadow: '0 12px 32px rgba(0,0,0,0.45)', border: '1px solid var(--c-line)' }}>
                {['Auto', 'Instant', 'Thinking'].map((m) => (
                  <button key={m} type="button" role="option" aria-selected={(thinking === 'off' ? 'Instant' : thinking === 'high' || thinking === 'max' ? 'Thinking' : 'Auto') === m}
                    onClick={() => { setModelOpen(false); if (m === 'Thinking') onThinking?.('high'); else if (m === 'Instant') onThinking?.('off'); else onThinking?.('auto'); }}
                    className="flex w-full items-center rounded-lg px-2 text-start hover:bg-white/10" style={{ height: 34, fontSize: 14 }}>
                    <span style={{ width: 16 }}>{(thinking === 'off' ? 'Instant' : thinking === 'high' || thinking === 'max' ? 'Thinking' : 'Auto') === m ? '✓' : ''}</span>{m}
                  </button>
                ))}
              </div>
            </>
          ) : null}
        </div>

        {/* Think — مفتاح تشغيل/إيقاف كما في الموقع الحيّ. */}
        {onThinking && (
          <button
            type="button"
            aria-pressed={thinking !== 'off'}
            onClick={() => onThinking(thinking === 'off' ? 'high' : 'off')}
            className="composer-think flex shrink-0 items-center gap-1.5 rounded-full ps-3 pe-3 transition-colors"
            style={{
              height: 36,
              fontSize: 16,
              lineHeight: '26px',
              color: thinking !== 'off' ? 'rgb(86, 146, 237)' : C.muted,
              background: thinking !== 'off' ? 'rgba(44, 103, 197, 0.1)' : 'transparent',
            }}
          >
            <LiveIcon name="brain" size={20} />
            <span className="think-text">Think</span>
          </button>
        )}

        <Tip label={dictating ? 'Cancel dictation' : 'Dictate'}
            shortcut={dictating ? 'Esc' : undefined} wrapperClassName="composer-voice">
          <button
            type="button"
            title={dictating ? 'Cancel dictation' : 'Dictate'}
            onClick={startDictation}
            aria-label="Dictate"
            aria-pressed={dictating}
            /* مقيس: 36×36 — وكان 32، أي 4 أقلّ و5 أسفل */
            className="composer-mic grid h-9 w-9 shrink-0 place-items-center self-center rounded-full transition-colors hover:bg-white/10"
            style={dictating ? { background: 'rgba(44,103,197,0.18)', color: 'rgb(99,168,248)' } : undefined}
          >
            <LiveIcon name="mic" size={20} />
          </button>
        </Tip>

        {streaming ? (
          <button
            type="button"
            title="Stop"
            aria-label="Stop"
            onClick={onStop}
            className="grid h-9 w-9 shrink-0 place-items-center"
            style={{ background: 'rgb(44, 103, 197)', color: '#ffffff', borderRadius: 8 }}
          >
            <span style={{ width: 12, height: 12, background: '#fff', borderRadius: 2, display: 'block' }} />
          </button>
        ) : canSend ? (
          <button
            type="button"
            title="Send"
            aria-label="Send"
            onClick={() => {
              onSend(outgoing);
              setLongText(null);
            }}
            className="composer-send grid h-9 w-9 shrink-0 place-items-center rounded-full"
            style={{ background: 'rgb(44, 103, 197)', color: '#ffffff' }}
          >
            <Icon name="arrowUp" size={20} style={{ opacity: 1 }} />
          </button>
        ) : !dictating ? (
          <button
            type="button"
            title="Start Voice"
            aria-label="Start Voice"
            className="composer-orb grid h-9 w-9 shrink-0 place-items-center rounded-full"
            style={{ background: 'rgb(44, 103, 197)', color: '#ffffff' }}
            onClick={() => window.dispatchEvent(new Event('gpt5:voice'))}
          >
            <LiveIcon name="voice" size={20} />
          </button>
        ) : null}
        {!streaming && !dictating && !canSend && (
          <button
            type="button"
            title="Send"
            aria-label="Send"
            disabled
            className="composer-send-empty h-9 w-9 shrink-0 place-items-center rounded-full opacity-40"
            style={{ background: 'rgb(44, 103, 197)', color: '#ffffff' }}
          >
            <Icon name="arrowUp" size={20} />
          </button>
        )}
        <div className="composer-dict-controls">
          <button type="button" title="Stop dictation" aria-label="Stop dictation" onClick={stopDictation}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-white/15" style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)' }}>
            <span style={{ width: 11, height: 11, background: '#fff', borderRadius: 1.5, display: 'block' }} />
          </button>
          <button type="button" title="Send" aria-label="Send" disabled={!canSend}
            onClick={() => { stopDictation(); if (canSend) { onSend(outgoing); setLongText(null); } }}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full disabled:opacity-40"
            style={{ background: 'rgb(44, 103, 197)', color: '#ffffff' }}>
            <Icon name="arrowUp" size={20} />
          </button>
        </div>
        </div>
      </div>

    </div>
  );
}


/** أيقونات بنود قائمة + — من sprite الموقع المحلّي */
const MENU_SYMBOLS: Record<string, string> = {
  photo: 'codex-icon-photo-light-20',
  folder: 'codex-icon-folder-light-16',
  folderOpen: 'codex-icon-folder-open-light-16',
  image: 'codex-icon-photo-light-20',
  globe: 'codex-icon-globe-light-20',
  research: 'codex-icon-diamond-sparkle-light-20',
  sketch: 'codex-icon-paintbrush-on-pencil-light-20',
  plugins: 'codex-icon-puzzle-piece-light-20',
};

function MenuGlyph({ name }: { name: string }) {
  const id = MENU_SYMBOLS[name] || MENU_SYMBOLS.image;
  return (
    <svg width={20} height={20} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <use href={`/home-icons.svg#${id}`} />
    </svg>
  );
}
