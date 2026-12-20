import { memo } from 'react';
import SuggestedUsers from '../community/SuggestedUsers';

const DesktopRightRail = memo(function DesktopRightRail({
  suggestedUsers,
  onRequireAuth,
  onToast,
}) {
  return (
    <aside className="desktop-right-rail">
      <SuggestedUsers
        users={suggestedUsers}
        variant="sidebar"
        onRequireAuth={onRequireAuth}
        onToast={onToast}
      />
      <div className="card rail-card">
        <h3 className="rail-card-title">How Rewards Work</h3>
        <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.55 }}>
          Publish your first post each day for <strong>+100 Pts</strong>. Like and comment on
          community posts to earn <strong>+5 Pts</strong> per post (up to 15 posts daily) and climb
          from Bronze to Diamond tier.
        </p>
      </div>
    </aside>
  );
});

export default DesktopRightRail;
