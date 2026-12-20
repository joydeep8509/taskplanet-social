import { memo } from 'react';
import { ChevronRight } from 'lucide-react';

const RewardTaskRow = memo(function RewardTaskRow({
  tone = 'amber',
  icon,
  title,
  description,
  badgeText,
  showChevron = false,
  onClick,
}) {
  const interactiveProps = onClick
    ? {
        role: 'button',
        tabIndex: 0,
        onClick,
        onKeyDown: (e) => e.key === 'Enter' && onClick(),
      }
    : {};

  return (
    <div className={`reward-task-row ${tone}`} {...interactiveProps}>
      <div className="reward-task-left">
        <div className={`reward-task-icon ${tone}`}>{icon}</div>
        <div>
          <div className="reward-task-title">{title}</div>
          <div className="reward-task-desc">{description}</div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <span className={`reward-task-badge ${tone}`}>{badgeText}</span>
        {showChevron && <ChevronRight size={16} color="#d97706" />}
      </div>
    </div>
  );
});

export default RewardTaskRow;
