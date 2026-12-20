import { memo } from 'react';
import { getAvatarBackground, getInitials } from '../../utils/formatters';

const Avatar = memo(function Avatar({ name, username, src, size = 'md' }) {
  if (src) {
    return (
      <div className={`avatar avatar-${size}`}>
        <img src={src} alt={name || username || 'User'} loading="lazy" decoding="async" />
      </div>
    );
  }

  return (
    <div
      className={`avatar avatar-${size}`}
      style={{ background: getAvatarBackground(username || name || 'user') }}
      aria-label={name || username}
    >
      {getInitials(name || username)}
    </div>
  );
});

export default Avatar;
