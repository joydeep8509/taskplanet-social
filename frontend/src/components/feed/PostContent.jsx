import { useState, useMemo, memo } from 'react';
import { splitTextWithLinks } from '../../utils/formatters';

const PostContent = memo(function PostContent({ text, image, authorName, onOpenImage }) {
  const [expanded, setExpanded] = useState(false);

  const isLongText = Boolean(text && text.length > 240);
  const visibleText = isLongText && !expanded ? `${text.slice(0, 240)}...` : text;

  const segments = useMemo(() => splitTextWithLinks(visibleText), [visibleText]);

  return (
    <>
      {text && (
        <div>
          <p className="post-text">
            {segments.map((seg) =>
              seg.isLink ? (
                <a key={seg.key} href={seg.text} target="_blank" rel="noopener noreferrer">
                  {seg.text}
                </a>
              ) : (
                <span key={seg.key}>{seg.text}</span>
              )
            )}
          </p>
          {isLongText && (
            <button
              type="button"
              className="read-more-btn"
              onClick={() => setExpanded((prev) => !prev)}
            >
              {expanded ? 'Show less' : 'Read more'}
            </button>
          )}
        </div>
      )}

      {image && (
        <div className="post-image-wrap">
          <img
            src={image}
            alt={`Post by ${authorName}`}
            className="post-image"
            loading="lazy"
            decoding="async"
            onClick={onOpenImage}
          />
        </div>
      )}
    </>
  );
});

export default PostContent;
