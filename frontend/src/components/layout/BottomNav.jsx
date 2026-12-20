import { memo } from 'react';
import { House, SquareCheck, Users, Gift, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const NAV_ITEMS = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'tasks', label: 'Tasks', icon: SquareCheck },
  { id: 'social', label: 'Social', icon: Users },
  { id: 'rewards', label: 'Rewards', icon: Gift },
  { id: 'profile', label: 'Profile', icon: User },
];

const BottomNav = memo(function BottomNav({ onSelectProfile, onFocusRewards }) {
  const { isAuthenticated } = useAuth();

  const handleClick = (id) => {
    if (id === 'profile' && !isAuthenticated) {
      onSelectProfile();
    } else if (id === 'rewards') {
      onFocusRewards?.();
    } else if (id === 'social' || id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <nav className="bottom-nav" aria-label="Bottom Navigation">
      {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          className={`bottom-nav-item ${id === 'social' ? 'active' : ''}`}
          onClick={() => handleClick(id)}
        >
          <Icon size={20} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
});

export default BottomNav;
