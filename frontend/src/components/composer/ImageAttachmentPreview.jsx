import { Link2, X } from 'lucide-react';

export default function ImageAttachmentPreview({
  showUrlInput,
  imageUrl,
  imagePreview,
  onUrlChange,
  onCloseUrlInput,
  onClearImage,
}) {
  return (
    <>
      {showUrlInput && (
        <div className="composer-url-row">
          <Link2 size={15} color="#6b7280" />
          <input
            type="url"
            className="composer-url-input"
            placeholder="Paste an image URL (https://...)"
            value={imageUrl}
            onChange={(e) => onUrlChange(e.target.value)}
          />
          <button type="button" onClick={onCloseUrlInput} aria-label="Close image URL input">
            <X size={15} />
          </button>
        </div>
      )}

      {imagePreview && (
        <div className="composer-preview">
          <img src={imagePreview} alt="Post preview" />
          <button
            type="button"
            className="composer-preview-remove"
            onClick={onClearImage}
            aria-label="Remove image"
          >
            <X size={15} />
          </button>
        </div>
      )}
    </>
  );
}
