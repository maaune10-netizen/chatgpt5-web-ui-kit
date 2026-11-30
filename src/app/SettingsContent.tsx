import { useEffect, useState } from 'react';
import { NotBuilt } from './NotBuilt';

/*
 * محتوى صفحات الإعدادات من التقاط حقيقي (`public/settings/<slug>.json`).
 * يحفظ: الصفوف، القيم، الأزرار بألوانها، والعبارات المستقلة (فراغ/خطأ).
 */

type Node = { tag: string; text: string; x: number; y: number; w: number; h: number; fs: string; fw: string; color: string; bg: string; checked?: string };
type Probe = { url: string; nodes: Node[]; buttons?: { tag?: string; text: string; box: { x: number; y: number; w: number; h: number }; fs: string; fw: string; color: string; bg: string; checked?: string }[] };
type Row = { label: string; hint?: string; controls: Node[] };
type Group = { title: string; titleControl?: Node; rows: Row[]; blocks: string[] };

const REAL_PATH: Record<string, string> = { general: 'general-settings', keyboard: 'keyboard-shortcuts', plugins: 'plugins-settings', 'security-and-login': 'security', 'chatgpt-storage': 'storage' };

function toGroups(nodes: Node[]): Group[] {
  const content = nodes.filter((n) => n.x > 340 && n.w > 10 && n.text).sort((a, b) => a.y - b.y || a.x - b.x);
  const used = new Set<Node>();
  const groups: Group[] = [];
  let current: Group = { title: '', rows: [], blocks: [] };

  const flush = () => { if (current.title || current.rows.length || current.blocks.length) groups.push(current); };

  for (const n of content) {
    if (used.has(n)) continue;
    const size = parseFloat(n.fs);
    if (size >= 16 && +n.fw >= 500 && n.h <= 32) {
      flush();
      const ctl = content.find((m) => m !== n && m.x > 880 && Math.abs(m.y - n.y) < 26);
      current = { title: n.text, titleControl: ctl, rows: [], blocks: [] };
      if (ctl) used.add(ctl);
      used.add(n);
      continue;
    }
    if (size === 14 && +n.fw >= 500 && n.w >= 60) {
      const hint = content.find((m) => !used.has(m) && m.x === n.x && m.y > n.y && m.y <= n.y + 26 && m.fs === n.fs && +m.fw < 500 && m.w > 80);
      const raw = content.filter((m) => !used.has(m) && m !== n && m !== hint && m.x > 800 && m.y >= n.y - 8 && m.y <= n.y + 34 && parseFloat(m.fs) <= 14);
      const controls = raw.filter((m) => !raw.some((b) => b !== m && b.tag === 'button' && b.text === m.text));
      used.add(n); if (hint) used.add(hint); controls.forEach((c) => used.add(c));
      current.rows.push({ label: n.text, hint: hint?.text, controls });
      continue;
    }
    if (size <= 16 && n.w > 140 && n.y > 60) {
      used.add(n);
      current.blocks.push(n.text);
    }
  }
  flush();
  return groups.filter((g) => g.rows.length || g.title || g.blocks.length);
}

export function SettingsContent({ slug, title }: { slug: string; title: string }) {
  const [groups, setGroups] = useState<Group[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    setGroups(null); setFailed(false);
    fetch(`/settings/${slug}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: Probe) => {
        if (!alive) return;
        if (!data.url.includes(`/settings/${REAL_PATH[slug] ?? slug}`)) { setFailed(true); return; }
        const seen = new Set(data.nodes.map((n) => `${n.text}@${Math.round(n.x)},${Math.round(n.y)}`));
        const btns: Node[] = (data.buttons ?? []).filter((b) => !seen.has(`${b.text || ''}@${Math.round(b.box.x)},${Math.round(b.box.y)}`)).map((b) => ({ tag: 'button', text: b.text || '', x: b.box.x, y: b.box.y, w: b.box.w, h: b.box.h, fs: b.fs, fw: b.fw, color: b.color, bg: b.bg, checked: b.checked }));
        setGroups(toGroups([...data.nodes, ...btns]));
      })
      .catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, [slug]);

  if (failed) return <div style={{ border: '1px solid #e8e8e8', borderRadius: 12 }}><NotBuilt title={title} needs={`لقطة /settings/${slug}`} /></div>;
  if (!groups) return <p style={{ fontSize: 14, color: 'var(--c-dim)' }}>Loading…</p>;
  if (!groups.length) return <p style={{ fontSize: 14, color: 'var(--c-muted)' }}>لا محتوى مُلتقط لهذه الصفحة بعد.</p>;

  return (
    <div>
      {groups.map((g, gi) => (
        <section key={`${g.title}-${gi}`} style={{ marginTop: gi ? 40 : 0 }}>
          {(g.title || g.titleControl) ? (
            <div className="flex items-start justify-between gap-4" style={{ marginBottom: 8 }}>
              <h2 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{g.title}</h2>
              {g.titleControl ? <Control n={g.titleControl} /> : null}
            </div>
          ) : null}
          <div>
            {g.rows.map((r) => (
              <div key={r.label} className="flex items-center gap-4 py-3" style={{ borderTop: '1px solid var(--c-line)', }}>
                <div className="min-w-0 flex-1">
                  <p style={{ fontSize: 14, lineHeight: '20px', fontWeight: 500 }}>{r.label}</p>
                  {r.hint ? <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>{r.hint}</p> : null}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {r.controls.map((c, i) => <Control key={`${c.text}-${i}`} n={c} />)}
                </div>
              </div>
            ))}
            {g.blocks.map((b, i) => (
              <p key={i} style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)', paddingBlock: 12 }}>{b}</p>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function Control({ n }: { n: Node }) {
  if (n.checked !== undefined && n.w <= 40 && n.h <= 24) {
    const on = n.checked === 'true' || n.checked === 'checked';
    return <span style={{ width: 32, height: 20, borderRadius: 999, background: on ? 'rgb(2,133,255)' : 'rgb(227,227,227)', display: 'inline-flex', alignItems: 'center', justifyContent: on ? 'flex-end' : 'flex-start', padding: 2 }}><span style={{ width: 16, height: 16, borderRadius: 999, background: '#fff' }} /></span>;
  }
  if (n.tag === 'kbd') {
    return <kbd style={{ font: '12px/12px inherit', color: 'var(--c-muted)', background: 'rgba(120,120,120,0.12)', padding: '4px 8px', borderRadius: 6 }}>{n.text}</kbd>;
  }
  if (n.text === 'Unassigned') {
    return <span style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)', opacity: 0.7 }}>Unassigned</span>;
  }
  if (!(n.tag === 'button' || n.tag === 'a')) {
    return <span style={{ fontSize: 14, lineHeight: '20px', color: n.color || '#5d5d5d', maxWidth: 320, textAlign: 'end' }}>{n.text}</span>;
  }
  const transparent = n.bg === 'rgba(0, 0, 0, 0)' || !n.bg;
  return (
    <span
      style={{
        display: 'inline-flex', alignItems: 'center', height: 36, paddingInline: 16, borderRadius: 18,
        fontSize: 14, color: n.color || '#0d0d0d',
        background: transparent ? 'var(--c-raised)' : n.bg,
        border: transparent ? '1px solid var(--c-line)' : '1px solid transparent',
        whiteSpace: 'nowrap',
      }}
    >{n.text}</span>
  );
}
