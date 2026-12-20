import { memo } from 'react';
import { Sparkles, CircleCheck } from 'lucide-react';

const PostRewardStrip = memo(function PostRewardStrip({
  rewardEarned,
  dailyDoneCount,
  dailyMax,
}) {
  return (
    <div className={`post-reward-strip ${rewardEarned ? 'earned' : ''}`}>
      <span className="post-reward-left">
        {rewardEarned ? <CircleCheck size={14} /> : <Sparkles size={14} />}
        <span>
          {rewardEarned
            ? 'Liked & Commented — +5 Pts Earned'
            : 'Like + Comment to earn +5 Pts'}
        </span>
      </span>
      <span>
        {dailyDoneCount}/{dailyMax}
      </span>
    </div>
  );
});

export default PostRewardStrip;
