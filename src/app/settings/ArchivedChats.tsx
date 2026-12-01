import { Button, Row } from './ui';

export default function ArchivedChats({
  items,
  onRestore,
  onDelete,
}: {
  items: Array<{ id: string; title: string; updatedAt: number }>;
  onRestore?: (id: string) => void;
  onDelete?: (id: string) => void;
}) {
  if (items.length === 0) {
    return <p style={{ fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>No archived chats.</p>;
  }
  return (
    <div>
      {items.map((c) => (
        <Row
          key={c.id}
          title={c.title}
          hint={new Date(c.updatedAt).toLocaleDateString()}
          right={
            <div className="flex items-center gap-2">
              <Button onClick={() => onRestore?.(c.id)}>Restore</Button>
              <Button onClick={() => onDelete?.(c.id)}>Delete</Button>
            </div>
          }
        />
      ))}
    </div>
  );
}
