import { useState, useRef, memo } from 'react';
import { Camera, Smile, Link2, Megaphone, Send, Star } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { postsAPI } from '../../services/api';
import { compressImageFile } from '../../utils/imageCompressor';
import EmojiPicker from './EmojiPicker';
import ImageAttachmentPreview from './ImageAttachmentPreview';

const CreatePost = memo(function CreatePost({
  textareaRef,
  onPostCreated,
  onRequireAuth,
  onToast,
}) {
  const { isAuthenticated, syncUser } = useAuth();
  const [text, setText] = useState('');
  const [category, setCategory] = useState('all');
  const [isBoosted, setIsBoosted] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fileInputRef = useRef(null);
  const canPublish = Boolean(text.trim() || imageFile || imageUrl.trim());

  const clearImage = () => {
    if (imagePreview.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(null);
    setImageUrl('');
    setImagePreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setError('Please choose an image smaller than 10 MB.');
      return;
    }

    setError('');
    const compressed = await compressImageFile(file);
    if (compressed.size > 4 * 1024 * 1024) {
      setError('Compressed image is still larger than 4 MB.');
      return;
    }

    if (imagePreview.startsWith('blob:')) URL.revokeObjectURL(imagePreview);
    setImageFile(compressed);
    setImageUrl('');
    setShowUrlInput(false);
    setImagePreview(URL.createObjectURL(compressed));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onRequireAuth('login');
      return;
    }
    if (!canPublish || submitting) return;

    setSubmitting(true);
    setError('');

    try {
      const res = await postsAPI.create({
        text: text.trim(),
        imageFile,
        imageUrl: imageUrl.trim(),
        category,
        isBoosted,
      });

      syncUser(res.user);
      onPostCreated(res.post);

      setText('');
      setIsBoosted(false);
      setShowEmoji(false);
      setShowUrlInput(false);
      clearImage();

      onToast(
        res.pointsAwarded > 0
          ? `Post published! +${res.pointsAwarded} Bonus Points earned`
          : 'Post published to feed!'
      );
    } catch (err) {
      setError(err.message || 'Could not publish post.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card composer-card" aria-label="Create Post">
      <div className="composer-top">
        <h2 className="composer-heading">Create Post</h2>
        <div className="composer-segment" role="tablist">
          <button
            type="button"
            className={`composer-segment-btn ${category === 'all' ? 'active' : ''}`}
            onClick={() => setCategory('all')}
          >
            All Posts
          </button>
          <button
            type="button"
            className={`composer-segment-btn ${category === 'promotions' ? 'active' : ''}`}
            onClick={() => setCategory('promotions')}
          >
            Promotions
          </button>
        </div>
      </div>

      <div className="composer-bonus-strip">
        <Star size={14} fill="#f59e0b" color="#f59e0b" />
        <span>First post of the day gets +100 Points!</span>
      </div>

      <form onSubmit={handleSubmit}>
        <textarea
          ref={textareaRef}
          className="composer-textarea"
          placeholder="What's on your mind?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={2000}
        />

        <ImageAttachmentPreview
          showUrlInput={showUrlInput}
          imageUrl={imageUrl}
          imagePreview={imagePreview}
          onUrlChange={(val) => {
            setImageUrl(val);
            setImageFile(null);
            setImagePreview(val);
          }}
          onCloseUrlInput={() => {
            setShowUrlInput(false);
            if (!imageFile) clearImage();
          }}
          onClearImage={clearImage}
        />

        {error && <div className="composer-error">{error}</div>}

        <div className="composer-footer">
          <div className="composer-tools">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={handleFileChange}
            />
            <button
              type="button"
              className="composer-tool-btn"
              onClick={() => fileInputRef.current?.click()}
              title="Upload photo"
            >
              <Camera size={18} />
            </button>

            <button
              type="button"
              className={`composer-tool-btn ${showEmoji ? 'active' : ''}`}
              onClick={() => setShowEmoji((prev) => !prev)}
              title="Add emoji"
            >
              <Smile size={18} />
            </button>

            <button
              type="button"
              className={`composer-tool-btn ${showUrlInput ? 'active' : ''}`}
              onClick={() => setShowUrlInput((prev) => !prev)}
              title="Attach image by URL"
            >
              <Link2 size={18} />
            </button>

            <button
              type="button"
              className={`composer-tool-btn ${isBoosted ? 'active' : ''}`}
              onClick={() => setIsBoosted((prev) => !prev)}
              title="Boost / Promote post"
            >
              <Megaphone size={16} />
              <span>{isBoosted ? 'Promoted' : 'Promote'}</span>
            </button>
          </div>

          <EmojiPicker
            isOpen={showEmoji}
            onSelect={(emoji) => setText((prev) => `${prev}${emoji}`)}
            onClose={() => setShowEmoji(false)}
          />

          <button type="submit" className="btn-primary" disabled={!canPublish || submitting}>
            <Send size={14} />
            {submitting ? 'Posting...' : 'Post'}
          </button>
        </div>
      </form>
    </section>
  );
});

export default CreatePost;
