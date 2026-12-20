import { memo } from 'react';

const TIER_ICONS = {
  Diamond: '💎',
  Platinum: '💠',
  Gold: '🥇',
  Bronze: '🥉',
};

const TierBadge = memo(function TierBadge({ tier, level = 1 }) {
  if (!tier) return null;
  return (
    <span className={`tier-badge ${tier}`}>
      <span>{level}</span>
      <span>{TIER_ICONS[tier] || '⭐'}</span>
      <span>{tier}</span>
    </span>
  );
});

export default TierBadge;
