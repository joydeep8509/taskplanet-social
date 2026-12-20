const AVATAR_GRADIENTS = [
  'linear-gradient(135deg, #f97316, #fb923c)',
  'linear-gradient(135deg, #2563eb, #60a5fa)',
  'linear-gradient(135deg, #7c3aed, #a78bfa)',
  'linear-gradient(135deg, #059669, #34d399)',
  'linear-gradient(135deg, #db2777, #f472b6)',
  'linear-gradient(135deg, #0891b2, #22d3ee)',
];

export function getAvatarBackground(seed = 'user') {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}

export function getInitials(name = 'U') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function formatRelativeTime(isoDate) {
  if (!isoDate) return 'Just now';
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000));
  if (seconds < 45) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
  return new Date(isoDate).toLocaleDateString();
}

/**
 * Splits plain text into text & clickable https:// URL segments safely without dangerouslySetInnerHTML.
 */
export function splitTextWithLinks(text = '') {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  return text.split(urlRegex).map((segment, index) => ({
    key: `${index}-${segment.slice(0, 12)}`,
    text: segment,
    isLink: /^https?:\/\/[^\s]+$/.test(segment),
  }));
}
