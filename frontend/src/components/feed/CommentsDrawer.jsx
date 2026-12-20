import { useState, memo } from 'react';
import { Send, Trash2, Pencil, Check, X } from 'lucide-react';
import { formatRelativeTime } from '../../utils/formatters';
import Avatar from '../ui/Avatar';

const CommentsDrawer = memo(function CommentsDrawer({
  comments,
  isAuthenticated,
  currentUserId,
  postAuthorId,
  submitting,
  onSubmitComment,
  onEditComment,
  onDeleteComment,
}) {
  const [text, setText] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || submitting) return;
    setText('');
    const ok = await onSubmitComment(trimmed);
    if (!ok) setText(trimmed);
  };

  const startEdit = (comment) => {
    setEditingId(comment.id);
    setEditingText(comment.text);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingText('');
  };

  const saveEdit = async (commentId) => {
    const trimmed = editingText.trim();
    if (!trimmed || savingEdit) return;
    setSavingEdit(true);
    const ok = await onEditComment(commentId, trimmed);
    setSavingEdit(false);
    if (ok) cancelEdit();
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
          {comments.map((c) => {
            const isTemp = String(c.id).startsWith('temp-');
            const isOwner = Boolean(currentUserId && String(c.userId) === String(currentUserId));
            const canDelete = Boolean(
              currentUserId && (isOwner || String(postAuthorId) === String(currentUserId)) && !isTemp
            );
            const isEditing = editingId === c.id;

            return (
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

                    <div className="comment-meta-right">
                      <span className="comment-time">
                        {formatRelativeTime(c.createdAt)}
                        {c.editedAt ? ' (edited)' : ''}
                      </span>

                      {isOwner && !isTemp && !isEditing && (
                        <button
                          type="button"
                          className="comment-icon-btn"
                          onClick={() => startEdit(c)}
                          aria-label="Edit comment"
                          title="Edit comment"
                        >
                          <Pencil size={12} />
                        </button>
                      )}

                      {canDelete && !isEditing && (
                        <button
                          type="button"
                          className="comment-icon-btn danger"
                          onClick={() => onDeleteComment(c.id)}
                          aria-label="Delete comment"
                          title="Delete comment"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  </div>

                  {isEditing ? (
                    <div className="comment-edit-row">
                      <input
                        type="text"
                        className="comment-edit-input"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        maxLength={500}
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            saveEdit(c.id);
                          } else if (e.key === 'Escape') {
                            cancelEdit();
                          }
                        }}
                      />
                      <button
                        type="button"
                        className="comment-icon-btn success"
                        disabled={!editingText.trim() || savingEdit}
                        onClick={() => saveEdit(c.id)}
                        aria-label="Save edit"
                        title="Save"
                      >
                        <Check size={14} />
                      </button>
                      <button
                        type="button"
                        className="comment-icon-btn"
                        onClick={cancelEdit}
                        aria-label="Cancel edit"
                        title="Cancel"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <p className="comment-text">{c.text}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
});

export default CommentsDrawer;
