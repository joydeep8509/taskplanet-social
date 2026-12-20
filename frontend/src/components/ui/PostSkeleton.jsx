export default function PostSkeleton() {
  return (
    <div className="card post-card" aria-hidden="true">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div className="skeleton" style={{ width: 42, height: 42, borderRadius: '50%' }} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div className="skeleton" style={{ width: '40%', height: 14 }} />
          <div className="skeleton" style={{ width: '26%', height: 11 }} />
        </div>
      </div>
      <div className="skeleton" style={{ width: '92%', height: 14 }} />
      <div className="skeleton" style={{ width: '74%', height: 14 }} />
      <div className="skeleton" style={{ width: '100%', height: 180, borderRadius: 12 }} />
    </div>
  );
}
