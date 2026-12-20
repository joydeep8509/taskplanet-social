import { useState } from 'react';
import { Copy, Check, ExternalLink } from 'lucide-react';
import Modal from '../ui/Modal';

export default function ShareModal({ isOpen, post, shareUrl, onClose, onShareConfirmed }) {
  const [copied, setCopied] = useState(false);

  const shareText = post?.text
    ? `${post.authorName}: "${post.text.slice(0, 120)}${post.text.length > 120 ? '...' : ''}"`
    : `Check out this post by ${post?.authorName} on TaskPlanet Social`;

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(shareText);

  const targets = [
    { name: 'WhatsApp', href: `https://wa.me/?text=${encodedText}%20${encodedUrl}` },
    { name: 'X (Twitter)', href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}` },
    { name: 'Telegram', href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}` },
    { name: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}` },
  ];

  const handleCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const input = document.createElement('input');
        input.value = shareUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      onShareConfirmed?.('Link copied to clipboard!');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      onShareConfirmed?.('Could not copy link. Copy it from the box below.');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Share Post">
      <h3 style={{ fontSize: 17, fontWeight: 800, marginBottom: 4 }}>Share post</h3>
      <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>
        Share this post with friends or copy the direct link.
      </p>

      <div className="share-grid">
        {targets.map((t) => (
          <a
            key={t.name}
            href={t.href}
            target="_blank"
            rel="noopener noreferrer"
            className="share-target-btn"
            onClick={() => {
              onShareConfirmed?.(`Shared via ${t.name}!`);
              onClose();
            }}
          >
            <span>{t.name}</span>
            <ExternalLink size={14} />
          </a>
        ))}
      </div>

      <div className="share-link-row">
        <input
          type="text"
          readOnly
          value={shareUrl}
          className="share-link-input"
          onFocus={(e) => e.target.select()}
        />
        <button type="button" className="btn-primary" onClick={handleCopy}>
          {copied ? <Check size={14} /> : <Copy size={14} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </Modal>
  );
}
