import { Suspense, useMemo, useState } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import { copyText } from '../lib/clipboard';
import { C, FONT, T } from '../lib/tokens';
import { GenUIBlock, isGenUILang } from './genui-shared';

/**
 * عرض ردود النموذج.
 *
 * مكتوب بلا مكتبات: النموذج يُخرج مجموعة محدودة من الصيغ، ومكتبة كاملة
 * ستضيف وزنًا لا يقابله نفع. ويُعرض النص الخام فورًا أثناء البثّ ثم يُنسَّق
 * عند اكتماله — فإعادة التنسيق مع كل حرف تُسبب وميضًا.
 */

interface Block {
  kind: 'p' | 'h1' | 'h2' | 'h3' | 'ul' | 'ol' | 'code' | 'quote' | 'hr' | 'table' | 'math';
  text?: string;
  items?: string[];
  lang?: string;
  /** هل أُغلق السياج؟ — أثناء البثّ لا يزال مفتوحًا، فالبرنامج ناقص بطبيعته */
  closed?: boolean;
  rows?: string[][];
}

function parse(src: string): Block[] {
  const lines = src.replace(/\r\n/g, '\n').split('\n');
  const out: Block[] = [];
  let i = 0;

  const isTableRow = (s: string) => /^\s*\|.*\|\s*$/.test(s);
  const cells = (s: string) =>
    s.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

  while (i < lines.length) {
    const line = lines[i];

    /*
     * كتلة كود. و`[\w-]*` لا `\w*`: وسم السياج الذي يكتبه النموذج هو
     * `openui-lang` وفيه شرطة، فـ`\w*` لا يطابقه — فكانت الكتلة تُقرأ
     * ككود عادي بلا وسم. وهو نفس الخطأ الذي وقع في أداة القياس.
     */
    const fence = /^\s*```([\w-]*)\s*$/.exec(line);
    if (fence) {
      const lang = fence[1] || '';
      const buf: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) buf.push(lines[i++]);
      /*
       * و«أُغلق» ليس تفصيلًا: أثناء البثّ يكون السياج مفتوحًا والبرنامج
       * ناقصًا — وظهور «٣ أخطاء» في أثناء الكتابة كذبٌ يختفي بعد ثانية.
       */
      const closed = i < lines.length;
      i++;
      out.push({ kind: 'code', text: buf.join('\n'), lang, closed });
      continue;
    }

    if (/^\s*$/.test(line)) {
      i++;
      continue;
    }

    if (/^\s*\$\$/.test(line)) {
      const buf: string[] = [];
      const first = line.replace(/^\s*\$\$/, '');
      if (first.trim().endsWith('$$')) {
        buf.push(first.trim().slice(0, -2));
        i++;
      } else {
        if (first.trim()) buf.push(first);
        i++;
        while (i < lines.length && !/\$\$\s*$/.test(lines[i])) buf.push(lines[i++]);
        if (i < lines.length) buf.push(lines[i++].replace(/\$\$\s*$/, ''));
      }
      out.push({ kind: 'math', text: buf.join('\n').trim() });
      continue;
    }

    if (/^\s*(---|\*\*\*|___)\s*$/.test(line)) {
      out.push({ kind: 'hr' });
      i++;
      continue;
    }

    /* جدول */
    if (isTableRow(line) && i + 1 < lines.length && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      const rows: string[][] = [cells(line)];
      i += 2;
      while (i < lines.length && isTableRow(lines[i])) rows.push(cells(lines[i++]));
      out.push({ kind: 'table', rows });
      continue;
    }

    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) {
      const lvl = Math.min(3, h[1].length);
      out.push({ kind: (`h${lvl}` as Block['kind']), text: h[2] });
      i++;
      continue;
    }

    if (/^\s*>\s?/.test(line)) {
      const buf: string[] = [];
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) buf.push(lines[i++].replace(/^\s*>\s?/, ''));
      out.push({ kind: 'quote', text: buf.join('\n') });
      continue;
    }

    if (/^\s*[-*+]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*+]\s+/, ''));
      out.push({ kind: 'ul', items });
      continue;
    }

    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*\d+[.)]\s+/, ''));
      out.push({ kind: 'ol', items });
      continue;
    }

    const buf: string[] = [];
    while (
      i < lines.length &&
      !/^\s*$/.test(lines[i]) &&
      !/^\s*```/.test(lines[i]) &&
      !/^(#{1,6})\s/.test(lines[i]) &&
      !/^\s*[-*+]\s+/.test(lines[i]) &&
      !/^\s*\d+[.)]\s+/.test(lines[i]) &&
      !isTableRow(lines[i])
    ) {
      buf.push(lines[i++]);
    }
    out.push({ kind: 'p', text: buf.join('\n') });
  }
  return out;
}

const safeLink = (url: string) => (/^(https?:\/\/|mailto:|\/|#)/i.test(url.trim()) ? url : '#');
const safeImage = (url: string) => (/^(https?:\/\/|\/|data:image\/|blob:)/i.test(url.trim()) ? url : '');

/** التنسيق داخل السطر: **عريض** *مائل* `كود` [رابط](url) */
function Inline({ text }: { text: string }) {
  const parts = useMemo(() => {
    const re = /(\$\$[^$]+\$\$|\$[^\s$](?:[^$\n]*[^\s$])?\$|!\[[^\]]*\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
    return text.split(re).filter((s) => s !== '');
  }, [text]);

  return (
    <>
      {parts.map((p, i) => {
        if (/^\$\$[^$]+\$\$$/.test(p)) return <span key={i} dangerouslySetInnerHTML={{ __html: katex.renderToString(p.slice(2, -2), { displayMode: true, throwOnError: false }) }} />;
        if (/^\$[^\s$](?:[^$\n]*[^\s$])?\$$/.test(p)) return <span key={i} dangerouslySetInnerHTML={{ __html: katex.renderToString(p.slice(1, -1), { throwOnError: false }) }} />;
        if (/^\*\*[^*]+\*\*$/.test(p)) return <strong key={i} style={{ fontWeight: 600 }}>{p.slice(2, -2)}</strong>;
        if (/^\*[^*\n]+\*$/.test(p)) return <em key={i}>{p.slice(1, -1)}</em>;
        if (/^`[^`]+`$/.test(p))
          return (
            <code
              key={i}
              style={{
                fontFamily: FONT.mono,
                fontSize: '0.92em',
                background: C.codeBg,
                borderRadius: 4,
                padding: '1px 5px',
              }}
            >
              {p.slice(1, -1)}
            </code>
          );
        const image = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(p);
        const imageSrc = image ? safeImage(image[2]) : '';
        if (image && imageSrc)
          return (
            <img
              key={i}
              src={imageSrc}
              alt={image[1]}
              loading="lazy"
              referrerPolicy="no-referrer"
              style={{ display: 'block', maxWidth: '100%', height: 'auto', borderRadius: 12, margin: '8px 0' }}
            />
          );
        const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(p);
        if (link)
          return (
            <a key={i} href={safeLink(link[2])} target="_blank" rel="noreferrer" style={{ color: 'var(--c-link)', textDecoration: 'underline' }}>
              {link[1]}
            </a>
          );
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

const KEYWORDS: Record<string, string[]> = {
  python: ['def', 'return', 'if', 'else', 'elif', 'for', 'while', 'in', 'not', 'and', 'or', 'import', 'from', 'as', 'class', 'try', 'except', 'finally', 'with', 'lambda', 'yield', 'pass', 'break', 'continue', 'raise', 'True', 'False', 'None'],
  javascript: ['function', 'return', 'if', 'else', 'const', 'let', 'var', 'for', 'while', 'of', 'in', 'new', 'class', 'try', 'catch', 'finally', 'async', 'await', 'import', 'export', 'from', 'default', 'true', 'false', 'null', 'undefined'],
  typescript: ['function', 'return', 'if', 'else', 'const', 'let', 'var', 'for', 'while', 'of', 'in', 'new', 'class', 'try', 'catch', 'finally', 'async', 'await', 'import', 'export', 'from', 'default', 'interface', 'type', 'true', 'false', 'null', 'undefined'],
  bash: ['if', 'then', 'else', 'fi', 'for', 'do', 'done', 'while', 'case', 'esac', 'function', 'echo', 'export', 'cd', 'return'],
  c: ['int', 'char', 'float', 'double', 'void', 'long', 'short', 'unsigned', 'signed', 'struct', 'union', 'enum', 'typedef', 'const', 'static', 'extern', 'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue', 'sizeof', 'include', 'define'],
  go: ['package', 'import', 'func', 'var', 'const', 'type', 'struct', 'interface', 'map', 'chan', 'go', 'defer', 'select', 'range', 'return', 'if', 'else', 'for', 'switch', 'case', 'break', 'continue', 'nil', 'true', 'false'],
  rust: ['fn', 'let', 'mut', 'const', 'struct', 'enum', 'impl', 'trait', 'use', 'mod', 'pub', 'match', 'if', 'else', 'for', 'while', 'loop', 'return', 'Some', 'None', 'Ok', 'Err', 'true', 'false'],
  sql: ['SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER', 'ON', 'GROUP', 'BY', 'ORDER', 'HAVING', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE', 'INDEX', 'DROP', 'ALTER', 'AS', 'AND', 'OR', 'NOT', 'NULL', 'LIMIT'],
};
const CODE_COLORS = {
  keyword: 'var(--c-code-kw)',
  entity: 'var(--c-code-fn)',
  string: 'var(--c-code-str)',
  number: 'var(--c-code-num)',
  comment: 'var(--c-code-comment)',
  plain: 'var(--c-code-plain)',
};

function highlightLine(line: string, lang: string, key: number) {
  const l = lang.toLowerCase();
  const fam = l.startsWith('py') ? 'python'
    : ['js', 'jsx', 'ts', 'tsx', 'javascript', 'typescript'].includes(l) ? 'javascript'
    : l === 'bash' || l === 'sh' || l === 'shell' ? 'bash'
    : ['c', 'h', 'cpp', 'c++', 'cc', 'hpp', 'objc'].includes(l) ? 'c'
    : ['java', 'kotlin', 'kt', 'csharp', 'cs'].includes(l) ? 'javascript'
    : l === 'go' || l === 'golang' ? 'go'
    : l === 'rust' || l === 'rs' ? 'rust'
    : l === 'sql' ? 'sql'
    : '';
  if (!fam) return <span key={key} style={{ color: CODE_COLORS.plain }}>{line || ' '}</span>;
  const words = new Set((KEYWORDS[fam] || []).map((w) => (fam === 'sql' ? w.toUpperCase() : w)));
  const re = /(#.*$|\/\/.*$|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\b\d+(?:\.\d+)?\b|[A-Za-z_$][\w$]*)/g;
  const out: React.ReactNode[] = [];
  let last = 0; let m: RegExpExecArray | null; let n = 0;
  while ((m = re.exec(line))) {
    if (m.index > last) out.push(<span key={`${key}-${n++}`} style={{ color: CODE_COLORS.plain }}>{line.slice(last, m.index)}</span>);
    const tok = m[0];
    let color = CODE_COLORS.plain;
    if (tok.startsWith('#') || tok.startsWith('//')) color = CODE_COLORS.comment;
    else if (tok.startsWith('"') || tok.startsWith("'") || tok.startsWith('`')) color = CODE_COLORS.string;
    else if (/^\d/.test(tok)) color = CODE_COLORS.number;
    else if (words.has(tok)) color = CODE_COLORS.keyword;
    else if (line.slice(Math.max(0, m.index - 4), m.index).trimEnd().endsWith('def') || line.slice(Math.max(0, m.index - 9), m.index).trimEnd().endsWith('function')) color = CODE_COLORS.entity;
    out.push(<span key={`${key}-${n++}`} style={{ color }}>{tok}</span>);
    last = m.index + tok.length;
  }
  if (last < line.length) out.push(<span key={`${key}-${n++}`} style={{ color: CODE_COLORS.plain }}>{line.slice(last)}</span>);
  return <span key={key}>{out.length ? out : ' '}</span>;
}

function CodeBlock({ text, lang }: { text: string; lang?: string }) {
  const [copied, setCopied] = useState(false);
  const [wrap, setWrap] = useState(false);
  const language = (lang || '').toLowerCase();
  const labels: Record<string, string> = { js: 'JavaScript', javascript: 'JavaScript', jsx: 'JSX', ts: 'TypeScript', typescript: 'TypeScript', tsx: 'TSX', py: 'Python', python: 'Python', sh: 'Bash', bash: 'Bash', shell: 'Shell', html: 'HTML', css: 'CSS', json: 'JSON', sql: 'SQL', c: 'C', cpp: 'C++', 'c++': 'C++', cs: 'C#', 'c#': 'C#', go: 'Go', rust: 'Rust', java: 'Java', md: 'Markdown', yaml: 'YAML' };
  const lines = text.split('\n');
  return (
    <div dir="ltr" className="relative overflow-hidden" style={{ textAlign: 'left', background: 'var(--c-code)', borderRadius: 24, border: '1px solid var(--c-code-border)', margin: '28px 0 20px' }}>
      <div className="flex items-center justify-between" style={{ height: 52, paddingInline: 16 }}>
        <div className="flex min-w-0 items-center gap-2">
          <svg width={20} height={20} viewBox="0 0 20 20" fill="currentColor" aria-hidden style={{ color: 'var(--c-text)' }}>
            <use href="/home-icons.svg#codex-icon-code-light-20" />
          </svg>
          <span style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {labels[language] || (lang ? lang[0].toUpperCase() + lang.slice(1) : 'Code')}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Enable word wrap"
            aria-pressed={wrap}
            onClick={() => setWrap((v) => !v)}
            className="grid place-items-center rounded-full hover:bg-white/10"
            style={{ width: 36, height: 36, color: 'var(--c-text)' }}
          >
            <svg width={20} height={20} viewBox="0 0 20 20" fill="currentColor" aria-hidden>
              <use href="/home-icons.svg#codex-icon-text-wrap-light-20" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Copy code"
            onClick={() => {
              void copyText(text).then((ok) => {
                if (ok) { setCopied(true); window.setTimeout(() => setCopied(false), 1400); }
              });
            }}
            className="grid place-items-center rounded-full hover:bg-white/10"
            style={{ width: 36, height: 36, color: copied ? 'rgb(74, 222, 128)' : 'var(--c-text)' }}
          >
            {copied ? (
              <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden><path d="M4 10.5l4 4 8-9" strokeLinecap="round" strokeLinejoin="round" /></svg>
            ) : (
              <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden>
                <rect x="7" y="7" width="9" height="9" rx="2" /><path d="M13 5.5A2.5 2.5 0 0010.5 3H6a3 3 0 00-3 3v4.5A2.5 2.5 0 005.5 13" strokeLinecap="round" />
              </svg>
            )}
          </button>
        </div>
      </div>
      <pre className="overflow-x-auto" style={{ margin: 0, padding: '8px 16px 38px' }}>
        <code style={{ fontFamily: FONT.mono, fontSize: 14, lineHeight: '24px', color: CODE_COLORS.plain, whiteSpace: wrap ? 'pre-wrap' : 'pre' }}>
          {lines.map((line, i) => <div key={i}>{highlightLine(line, language, i)}</div>)}
        </code>
      </pre>
    </div>
  );
}

export function Markdown({ text, mono }: { text: string; mono?: boolean }) {
  const blocks = useMemo(() => parse(text), [text]);

  if (mono) {
    return (
      <pre style={{ margin: 0, fontFamily: FONT.mono, fontSize: 13, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{text}</pre>
    );
  }

  return (
    <div style={{ fontSize: T.body.size, lineHeight: `${T.body.lh}px`, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
      {blocks.map((b, i) => {
        switch (b.kind) {
          case 'h1':
            return <h1 key={i} style={{ fontSize: T.h1.size, lineHeight: `${T.h1.lh}px`, fontWeight: 600, margin: '20px 0 8px' }}><Inline text={b.text || ''} /></h1>;
          case 'h2':
            return <h2 key={i} style={{ fontSize: T.h2.size, lineHeight: `${T.h2.lh}px`, fontWeight: 600, margin: '18px 0 8px' }}><Inline text={b.text || ''} /></h2>;
          case 'h3':
            return <h3 key={i} style={{ fontSize: T.h3.size, lineHeight: `${T.h3.lh}px`, letterSpacing: T.h3.ls, fontWeight: 600, margin: '16px 0 6px' }}><Inline text={b.text || ''} /></h3>;
          case 'hr':
            return <hr key={i} style={{ border: 0, borderTop: `1px solid ${C.line}`, margin: '16px 0' }} />;
          case 'code':
            /*
             * كتلة `openui-lang` ليست كودًا يُقرأ بل واجهةٌ تُرسم.
             * و`Suspense` لأنّ العارض يُحمَّل عند الطلب — فمن لا يرى
             * واجهة لا يحمّل مكتبتها.
             */
            return isGenUILang(b.lang) ? (
              <Suspense
                key={i}
                fallback={
                  <div className="my-3 rounded-2xl px-3 py-6 text-center" style={{ border: `1px solid ${C.line}`, fontSize: 12, color: C.muted }}>
                    Loading the UI renderer…
                  </div>
                }
              >
                <GenUIBlock code={b.text || ''} complete={b.closed} />
              </Suspense>
            ) : (
              <CodeBlock key={i} text={b.text || ''} lang={b.lang} />
            );
          case 'quote':
            return (
              <blockquote key={i} style={{ borderLeft: `3px solid ${C.line}`, margin: '12px 0', padding: '2px 0 2px 14px', color: C.muted }}>
                <Inline text={b.text || ''} />
              </blockquote>
            );
          case 'ul':
            return (
              <ul key={i} style={{ margin: '8px 0', paddingInlineStart: 22, listStyle: 'disc' }}>
                {(b.items || []).map((it, k) => <li key={k} style={{ margin: '3px 0' }}><Inline text={it} /></li>)}
              </ul>
            );
          case 'ol':
            return (
              <ol key={i} style={{ margin: '8px 0', paddingInlineStart: 22, listStyle: 'decimal' }}>
                {(b.items || []).map((it, k) => <li key={k} style={{ margin: '3px 0' }}><Inline text={it} /></li>)}
              </ol>
            );
          case 'table': {
            const rows = b.rows || [];
            const [head, ...body] = rows;
            return (
              <div key={i} className="my-3 overflow-x-auto">
                <table style={{ borderCollapse: 'collapse', fontSize: 14, minWidth: 320 }}>
                  <thead>
                    <tr>
                      {(head || []).map((c, k) => (
                        <th key={k} dir="auto" style={{ textAlign: 'start', padding: '8px 12px', borderBottom: `1px solid ${C.line}`, fontWeight: 600, whiteSpace: 'nowrap' }}>
                          <Inline text={c} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {body.map((r, ri) => (
                      <tr key={ri}>
                        {r.map((c, ci) => (
                          <td key={ci} dir="auto" style={{ padding: '8px 12px', borderBottom: `1px solid var(--c-table-line)`, verticalAlign: 'top' }}>
                            <Inline text={c} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
          }
          case 'math':
            return (
              <div key={i} className="my-4 overflow-x-auto" dir="ltr" style={{ textAlign: 'center' }}
                dangerouslySetInnerHTML={{ __html: katex.renderToString(b.text || '', { displayMode: true, throwOnError: false }) }} />
            );
          default:
            return <p key={i} style={{ margin: '10px 0' }}><Inline text={b.text || ''} /></p>;
        }
      })}
    </div>
  );
}
