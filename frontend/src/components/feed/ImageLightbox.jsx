import { useEffect } from 'react';
import { createPortal } from 'react-dom';

export default function ImageLightbox({ src, alt, onClose }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return createPortal(
    <div className="lightbox-overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <img src={src} alt={alt || 'Full size preview'} className="lightbox-img" />
    </div>,
    document.body
  );
}
