import { memo } from 'react';
import { Trophy, FileText, Heart, CircleCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import RewardTaskRow from './RewardTaskRow';

const RewardsCard = memo(function RewardsCard({ onFocusComposer }) {
  const { user } = useAuth();

  const firstPostDone = user?.dailyProgress?.firstPostClaimed || false;
  const completedInteractions = user?.dailyProgress?.completedInteractions || 0;
  const maxInteractions = user?.dailyProgress?.maxInteractions || 15;
  const pointsLeft = user?.dailyProgress?.pointsLeftToday ?? 175;

  return (
    <section className="card rewards-card" aria-label="Daily Social Rewards">
      <div className="rewards-banner">
        <div className="rewards-banner-left">
          <div className="rewards-trophy">
            <Trophy size={19} />
          </div>
          <div>
            <div className="rewards-title">Daily Social Rewards</div>
            <div className="rewards-subtitle">Complete tasks to earn bonus points</div>
          </div>
        </div>
        <span className="rewards-left-pill">+{pointsLeft} Pts Left</span>
      </div>

      <div className="rewards-list">
        <RewardTaskRow
          tone={firstPostDone ? 'done' : 'amber'}
          icon={firstPostDone ? <CircleCheck size={18} /> : <FileText size={17} />}
          title="Publish Your 1st Post"
          description={
            firstPostDone
              ? 'Completed today — +100 Points earned!'
              : 'Share a post today & get +100 Points!'
          }
          badgeText={firstPostDone ? 'Done' : '+100 Pts'}
          showChevron={!firstPostDone}
          onClick={onFocusComposer}
        />

        <RewardTaskRow
          tone="blue"
          icon={<Heart size={17} fill="#ffffff" />}
          title="Like & Comment on Posts"
          description="+5 Pts per post • Like & comment same post"
          badgeText={`${completedInteractions} / ${maxInteractions}`}
        />
      </div>
    </section>
  );
});

export default RewardsCard;
