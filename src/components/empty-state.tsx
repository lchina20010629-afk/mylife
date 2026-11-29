export function EmptyState({ title, body }: { title: string; body?: string }) {
  return (
    <div className="empty">
      <p className="empty-title">{title}</p>
      {body ? <p className="empty-body">{body}</p> : null}
    </div>
  );
}
