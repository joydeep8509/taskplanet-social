import { useState, useRef, memo } from 'react';
import { Ellipsis, Copy, Trash2 } from 'lucide-react';
import { formatRelativeTime } from '../../utils/formatters';
import { useClickOutside } from '../../hooks/useClickOutside';
import Avatar from '../ui/Avatar';
import TierBadge from '../ui/TierBadge';

const PostHeader = memo(function PostHeader({
  authorName,
  authorUsername,
  authorAvatar,
  authorTier,
  authorLevel,
  createdAt,
  isOwnPost,
  isFollowing,
  onFollow,
  onShare,
  onDelete,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useClickOutside(menuRef, menuOpen, () => setMenuOpen(false));

  return (
    <div className="post-header">
      <div className="post-author-group">
        <Avatar name={authorName} username={authorUsername} src={authorAvatar} size="md" />
        <div className="post-author-meta">
          <div className="post-author-line">
            <span className="post-author-name">{authorName}</span>
            <TierBadge tier={authorTier} level={authorLevel} />
          </div>
          <div className="post-submeta">
            <span>@{authorUsername}</span>
            <span>•</span>
            <span>{formatRelativeTime(createdAt)}</span>
          </div>
        </div>
      </div>

      <div className="post-header-actions" ref={menuRef}>
        {!isOwnPost && (
          <button
            type="button"
            className={`follow-btn ${isFollowing ? 'following' : ''}`}
            onClick={onFollow}
          >
            {isFollowing ? 'Following' : 'Follow'}
          </button>
        )}

        <button
          type="button"
          className="more-btn"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Post options"
        >
          <Ellipsis size={18} />
        </button>

        {menuOpen && (
          <div className="post-dropdown">
            <button
              type="button"
              className="profile-menu-item"
              onClick={() => {
                setMenuOpen(false);
                onShare();
              }}
            >
              <Copy size={14} />
              Copy post link
            </button>
            {isOwnPost && (
              <button
                type="button"
                className="profile-menu-item danger"
                onClick={() => {
                  setMenuOpen(false);
                  onDelete();
                }}
              >
                <Trash2 size={14} />
                Delete post
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
});

export default PostHeader;
