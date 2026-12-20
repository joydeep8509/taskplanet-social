export default function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="card state-card">
      <h3>{title}</h3>
      <p>{description}</p>
      {actionLabel && onAction && (
        <button type="button" className="btn-primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
