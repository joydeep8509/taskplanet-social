export default function Toast({ message }) {
  if (!message) return null;
  return (
    <div className="toast-container" role="status" aria-live="polite">
      <div className="toast-pill">{message}</div>
    </div>
  );
}
