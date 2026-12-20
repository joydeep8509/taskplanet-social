import { useState, useRef, memo } from 'react';
import { Star, Sun, LogOut, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useClickOutside } from '../../hooks/useClickOutside';
import Avatar from '../ui/Avatar';

const TopHeader = memo(function TopHeader({ onOpenAuth, onFocusRewards }) {
  const { user, isAuthenticated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useClickOutside(menuRef, menuOpen, () => setMenuOpen(false));

  return (
    <header className="top-header">
      <div className="top-header-inner">
        <div className="brand-title">
          Social
          <span className="brand-dot" aria-hidden="true" />
        </div>

        <div className="header-pills">
          <div className="points-pill" title="Your Social Points">
            <span>{user ? user.points : 50}</span>
            <Star size={14} fill="#f59e0b" color="#f59e0b" />
          </div>

          <div className="wallet-pill" title="Wallet Balance">
            ₹{(user?.walletBalance ?? 0).toFixed(2)}
          </div>

          <button
            type="button"
            className="header-icon-btn"
            onClick={onFocusRewards}
            title="Daily Rewards"
            aria-label="Daily Rewards"
          >
            <Sun size={18} />
          </button>

          {isAuthenticated ? (
            <div className="profile-trigger" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-label="Account menu"
              >
                <Avatar name={user.name} username={user.username} src={user.avatar} size="sm" />
              </button>

              {menuOpen && (
                <div className="profile-menu">
                  <div className="profile-menu-header">
                    <div className="profile-menu-name">{user.name}</div>
                    <div className="profile-menu-handle">
                      @{user.username} • {user.tier}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="profile-menu-item danger"
                    onClick={() => {
                      setMenuOpen(false);
                      logout();
                    }}
                  >
                    <LogOut size={15} />
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button type="button" className="btn-primary" onClick={() => onOpenAuth('login')}>
              <LogIn size={14} />
              Login
            </button>
          )}
        </div>
      </div>
    </header>
  );
});

export default TopHeader;
