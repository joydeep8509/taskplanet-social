import { memo } from 'react';
import { Search, X, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Avatar from '../ui/Avatar';

const SearchBar = memo(function SearchBar({ value, onChange, onSubmit, onOpenAuth }) {
  const { user, isAuthenticated } = useAuth();

  return (
    <form
      className="search-bar-row"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
    >
      <div className="search-input-wrap">
        <input
          type="text"
          className="search-input"
          placeholder="Search promotions, users, posts..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
        {value && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={() => onChange('')}
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <button type="submit" className="search-submit-btn" aria-label="Search">
        <Search size={18} />
      </button>

      <button
        type="button"
        onClick={() => {
          if (!isAuthenticated) onOpenAuth('signup');
        }}
        title={isAuthenticated ? `@${user.username}` : 'Sign up / Login'}
        aria-label="Profile"
      >
        {isAuthenticated ? (
          <Avatar name={user.name} username={user.username} src={user.avatar} size="sm" />
        ) : (
          <div
            className="avatar avatar-sm"
            style={{ background: 'linear-gradient(135deg, #f97316, #2563eb)' }}
          >
            <User size={16} />
          </div>
        )}
      </button>
    </form>
  );
});

export default SearchBar;
