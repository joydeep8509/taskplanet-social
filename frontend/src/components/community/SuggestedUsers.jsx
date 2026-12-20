import { memo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import Avatar from '../ui/Avatar';

const SuggestedUsers = memo(function SuggestedUsers({
  users,
  variant = 'carousel',
  onRequireAuth,
  onToast,
}) {
  const { user, isAuthenticated, syncUser } = useAuth();

  if (!users || users.length === 0) return null;

  const handleFollow = async (target) => {
    if (!isAuthenticated) {
      onRequireAuth('login');
      return;
    }
    try {
      const res = await authAPI.toggleFollow(target.id);
      syncUser(res.user);
      onToast(res.following ? `Following @${target.username}` : `Unfollowed @${target.username}`);
    } catch (err) {
      onToast(err.message || 'Could not update follow');
    }
  };

  if (variant === 'sidebar') {
    return (
      <div className="card rail-card">
        <h3 className="rail-card-title">Suggested for you</h3>
        <div className="rail-user-list">
          {users.slice(0, 5).map((u) => {
            const isFollowing = Boolean(user?.following?.includes(u.id));
            return (
              <div key={u.id} className="rail-user-row">
                <div className="rail-user-info">
                  <Avatar name={u.name} username={u.username} src={u.avatar} size="sm" />
                  <div style={{ minWidth: 0 }}>
                    <div className="rail-user-name">{u.name}</div>
                    <div className="rail-user-sub">@{u.username}</div>
                  </div>
                </div>
                <button
                  type="button"
                  className={`follow-btn ${isFollowing ? 'following' : ''}`}
                  onClick={() => handleFollow(u)}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <section className="card suggested-card" aria-label="Suggested users">
      <div className="suggested-header">
        <h3 className="suggested-title">Suggested for you</h3>
      </div>
      <div className="suggested-scroll">
        {users.map((u) => {
          const isFollowing = Boolean(user?.following?.includes(u.id));
          return (
            <div key={u.id} className="suggested-user-tile">
              <Avatar name={u.name} username={u.username} src={u.avatar} size="lg" />
              <div className="suggested-user-name">{u.name}</div>
              <div className="suggested-user-handle">@{u.username}</div>
              <button
                type="button"
                className={`follow-btn ${isFollowing ? 'following' : ''}`}
                onClick={() => handleFollow(u)}
              >
                {isFollowing ? 'Following' : 'Follow'}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
});

export default SuggestedUsers;
