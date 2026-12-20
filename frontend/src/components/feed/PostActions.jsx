import { memo } from 'react';
import { Heart, MessageSquare, Share2 } from 'lucide-react';

const PostActions = memo(function PostActions({
  isLiked,
  likesCount,
  commentsCount,
  sharesCount,
  onLike,
  onToggleComments,
  onShare,
}) {
  return (
    <div className="post-actions">
      <button
        type="button"
        className={`post-action-btn ${isLiked ? 'liked' : ''}`}
        onClick={onLike}
        aria-label="Like post"
      >
        <Heart
          size={18}
          fill={isLiked ? '#e11d48' : 'none'}
          color={isLiked ? '#e11d48' : 'currentColor'}
        />
        <span>{likesCount}</span>
        <span className="pts-chip pink">+5</span>
      </button>

      <button
        type="button"
        className="post-action-btn"
        onClick={onToggleComments}
        aria-label="Toggle comments"
      >
        <MessageSquare size={17} />
        <span>{commentsCount}</span>
        <span className="pts-chip purple">+5</span>
      </button>

      <button
        type="button"
        className="post-action-btn"
        onClick={onShare}
        aria-label="Share post"
      >
        <Share2 size={17} />
        <span>{sharesCount}</span>
      </button>
    </div>
  );
});

export default PostActions;
