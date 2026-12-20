import { memo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { NAV_ITEMS } from './BottomNav';

const DesktopLeftRail = memo(function DesktopLeftRail({
  onSelectProfile,
  onFocusComposer,
  onFocusRewards,
}) {
  const { isAuthenticated } = useAuth();

  return (
    <aside className="desktop-left-rail">
      <nav className="card rail-nav" aria-label="Primary Navigation">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={`rail-nav-item ${id === 'social' ? 'active' : ''}`}
            onClick={() => {
              if (id === 'profile' && !isAuthenticated) onSelectProfile();
              if (id === 'rewards') onFocusRewards?.();
              if (id === 'social' || id === 'home') {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
          >
            <Icon size={18} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      <button
        type="button"
        className="btn-primary"
        style={{ width: '100%', padding: '11px 16px', fontSize: 14 }}
        onClick={onFocusComposer}
      >
        + New Post
      </button>
    </aside>
  );
});

export default DesktopLeftRail;
