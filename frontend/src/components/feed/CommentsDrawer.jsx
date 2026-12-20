import { useState, memo } from 'react';
import { Send } from 'lucide-react';
import { formatRelativeTime } from '../../utils/formatters';
import Avatar from '../ui/Avatar';

const CommentsDrawer = memo(function CommentsDrawer({
  comments,
  isAuthenticated,
  submitting,
  onSubmitComment,
}) {
  const [text, setText] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || submitting) return;
    setText('');
    const ok = await onSubmitComment(trimmed);
    if (!ok) setText(trimmed);
  };

  return (
    <div className="comments-section">
      <form className="comment-form" onSubmit={handleSubmit}>
        <input
          type="text"
          className="comment-input"
          placeholder={isAuthenticated ? 'Write a comment...' : 'Log in to write a comment...'}
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={500}
        />
        <button type="submit" className="btn-primary" disabled={!text.trim() || submitting}>
          <Send size={13} />
          Send
        </button>
      </form>

      {comments.length === 0 ? (
        <p style={{ fontSize: 12.5, color: 'var(--text-muted)', padding: '2px 4px' }}>
          No comments yet. Be the first to comment!
        </p>
      ) : (
        <div className="comment-list">
          {comments.map((c) => (
            <div key={c.id} className="comment-item">
              <Avatar
                name={c.authorName || c.username}
                username={c.username}
                src={c.authorAvatar}
                size="sm"
              />
              <div className="comment-bubble">
                <div className="comment-header">
                  <div>
                    <span className="comment-author">{c.authorName || c.username}</span>
                    <span className="comment-handle">@{c.username}</span>
                  </div>
                  <span className="comment-time">{formatRelativeTime(c.createdAt)}</span>
                </div>
                <p className="comment-text">{c.text}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
});

export default CommentsDrawer;
