import { ChevronRight } from 'lucide-react';

function StorageRow({ title, hint, href }: { title: string; hint: string; href: string }) {
  return (
    <button
      type="button"
      onClick={() => window.open(href, '_blank', 'noopener')}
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

export default function Storage() {
  return (
    <div>
      <div>
        <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>0 B of 512 MB used</p>
        <div
          role="progressbar"
          aria-label="Storage used"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          style={{ marginTop: 10, height: 8, borderRadius: 999, background: 'rgba(255,255,255,0.18)', overflow: 'hidden' }}
        >
          <div style={{ width: '0%', height: '100%', borderRadius: 999, background: 'rgb(2,133,255)' }} />
        </div>
      </div>

      <section style={{ marginTop: 48 }}>
        <h2 style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>Manage storage</h2>
        <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>Manage your storage to free up space</p>
        <div style={{ marginTop: 10 }}>
          <StorageRow title="Files" hint="0 B • 0 files" href="https://chatgpt.com/library?tab=all&storage_cleanup=true" />
          <StorageRow title="Images" hint="0 B • 0 images" href="https://chatgpt.com/library?tab=images" />
        </div>
      </section>
    </div>
  );
}
