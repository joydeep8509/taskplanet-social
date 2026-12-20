import { useRef } from 'react';
import { useClickOutside } from '../../hooks/useClickOutside';

const QUICK_EMOJIS = ['😊', '🔥', '🚀', '🎉', '❤️', '🙌', '💡', '🌟', '👏', '💯', '☀️', '🙏'];

export default function EmojiPicker({ isOpen, onSelect, onClose }) {
  const popoverRef = useRef(null);
  useClickOutside(popoverRef, isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div className="emoji-popover" ref={popoverRef}>
      {QUICK_EMOJIS.map((emoji) => (
        <button
          key={emoji}
          type="button"
          className="emoji-btn"
          onClick={() => onSelect(emoji)}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}
