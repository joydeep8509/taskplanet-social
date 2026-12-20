import { useState, useCallback, memo } from 'react';
import { Rocket } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { postsAPI, authAPI } from '../../services/api';
import PostHeader from './PostHeader';
import PostContent from './PostContent';
import PostRewardStrip from './PostRewardStrip';
import PostActions from './PostActions';
import CommentsDrawer from './CommentsDrawer';
import LikesModal from './LikesModal';
import ShareModal from './ShareModal';
import ImageLightbox from './ImageLightbox';

const PostCard = memo(function PostCard({
  post,
  onUpdatePost,
  onDeletePost,
  onRequireAuth,
  onToast,
}) {
  const { user, isAuthenticated, syncUser } = useAuth();
  const [commentsOpen, setCommentsOpen] = useState(false);
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [likesModalOpen, setLikesModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const isOwnPost = Boolean(user && post.authorId === user.id);
  const isFollowing = Boolean(user?.following?.includes(post.authorId));
  const dailyDoneCount = user?.dailyProgress?.completedInteractions ?? 0;
  const dailyMax = user?.dailyProgress?.maxInteractions ?? 15;
  const rewardEarned = Boolean(post.isLiked && post.hasCommented);
  const shareUrl = `${window.location.origin}/#post-${post.id}`;

  const handleLike = useCallback(async () => {
    if (!isAuthenticated) {
      onRequireAuth('login');
      return;
    }

    const previousPost = post;
    const nextLiked = !post.isLiked;
    const nextLikedBy = nextLiked
      ? [...post.likedBy, { userId: user.id, username: user.username }]
      : post.likedBy.filter((l) => l.userId !== user.id);

    onUpdatePost({
      ...post,
      isLiked: nextLiked,
      likesCount: nextLiked ? post.likesCount + 1 : Math.max(0, post.likesCount - 1),
      likedBy: nextLikedBy,
    });

    try {
      const res = await postsAPI.toggleLike(post.id);
      syncUser(res.user);
      onUpdatePost({
        ...post,
        isLiked: res.liked,
        likesCount: res.likesCount,
        likedBy: res.likedBy,
      });
      if (res.pointsAwarded > 0) {
        onToast(`+${res.pointsAwarded} Points earned for Like + Comment!`);
      }
    } catch (err) {
      onUpdatePost(previousPost);
      onToast(err.message || 'Failed to update like');
    }
  }, [isAuthenticated, onRequireAuth, post, user, onUpdatePost, syncUser, onToast]);

  const handleCommentSubmit = useCallback(
    async (trimmed) => {
      if (!isAuthenticated) {
        onRequireAuth('login');
        return false;
      }

      setCommentSubmitting(true);
      const previousPost = post;
      const optimisticComment = {
        id: `temp-${Date.now()}`,
        userId: user.id,
        username: user.username,
        authorName: user.name,
        authorAvatar: user.avatar,
        text: trimmed,
        createdAt: new Date().toISOString(),
        editedAt: null,
      };

      onUpdatePost({
        ...post,
        hasCommented: true,
        commentsCount: post.commentsCount + 1,
        comments: [...post.comments, optimisticComment],
      });

      try {
        const res = await postsAPI.addComment(post.id, trimmed);
        syncUser(res.user);
        onUpdatePost({
          ...post,
          hasCommented: true,
          commentsCount: res.commentsCount,
          comments: [...previousPost.comments, res.comment],
        });
        if (res.pointsAwarded > 0) {
          onToast(`+${res.pointsAwarded} Points earned for Like + Comment!`);
        }
        return true;
      } catch (err) {
        onUpdatePost(previousPost);
        onToast(err.message || 'Could not post comment');
        return false;
      } finally {
        setCommentSubmitting(false);
      }
    },
    [isAuthenticated, onRequireAuth, post, user, onUpdatePost, syncUser, onToast]
  );

  const handleEditComment = useCallback(
    async (commentId, trimmed) => {
      if (!isAuthenticated) {
        onRequireAuth('login');
        return false;
      }

      const previousPost = post;
      const optimisticComments = post.comments.map((c) =>
        c.id === commentId
          ? { ...c, text: trimmed, editedAt: new Date().toISOString() }
          : c
      );

      onUpdatePost({ ...post, comments: optimisticComments });

      try {
        const res = await postsAPI.editComment(post.id, commentId, trimmed);
        onUpdatePost({
          ...post,
          comments: post.comments.map((c) => (c.id === commentId ? res.comment : c)),
        });
        onToast('Comment updated');
        return true;
      } catch (err) {
        onUpdatePost(previousPost);
        onToast(err.message || 'Could not update comment');
        return false;
      }
    },
    [isAuthenticated, onRequireAuth, post, onUpdatePost, onToast]
  );

  const handleDeleteComment = useCallback(
    async (commentId) => {
      if (!isAuthenticated) {
        onRequireAuth('login');
        return;
      }

      const previousPost = post;
      const nextComments = post.comments.filter((c) => c.id !== commentId);
      const stillCommented = nextComments.some((c) => c.userId === user.id);

      onUpdatePost({
        ...post,
        comments: nextComments,
        commentsCount: nextComments.length,
        hasCommented: stillCommented,
      });

      try {
        const res = await postsAPI.deleteComment(post.id, commentId);
        onUpdatePost({
          ...post,
          comments: nextComments,
          commentsCount: res.commentsCount,
          hasCommented: stillCommented,
        });
        onToast('Comment deleted');
      } catch (err) {
        onUpdatePost(previousPost);
        onToast(err.message || 'Could not delete comment');
      }
    },
    [isAuthenticated, onRequireAuth, post, user, onUpdatePost, onToast]
  );

  const recordShare = useCallback(
    async (message) => {
      onToast(message);
      onUpdatePost({ ...post, sharesCount: post.sharesCount + 1 });
      try {
        const res = await postsAPI.share(post.id);
        onUpdatePost({ ...post, sharesCount: res.sharesCount });
      } catch {
        // Keep optimistic count if background counter request fails
      }
    },
    [post, onUpdatePost, onToast]
  );

  const handleShare = useCallback(async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${post.authorName} on TaskPlanet Social`,
          text: post.text || `Check out this post by ${post.authorName}`,
          url: shareUrl,
        });
        await recordShare('Post shared!');
        return;
      } catch (err) {
        if (err.name === 'AbortError') return;
      }
    }
    setShareModalOpen(true);
  }, [post.authorName, post.text, shareUrl, recordShare]);

  const handleFollow = useCallback(async () => {
    if (!isAuthenticated) {
      onRequireAuth('login');
      return;
    }
    try {
      const res = await authAPI.toggleFollow(post.authorId);
      syncUser(res.user);
      onToast(
        res.following ? `Following @${post.authorUsername}` : `Unfollowed @${post.authorUsername}`
      );
    } catch (err) {
      onToast(err.message || 'Could not update follow status');
    }
  }, [isAuthenticated, onRequireAuth, post.authorId, post.authorUsername, syncUser, onToast]);

  const handleDelete = useCallback(async () => {
    try {
      await postsAPI.remove(post.id);
      onDeletePost(post.id);
      onToast('Post deleted');
    } catch (err) {
      onToast(err.message || 'Could not delete post');
    }
  }, [post.id, onDeletePost, onToast]);

  return (
    <article className="card post-card" id={`post-${post.id}`}>
      {post.isBoosted && (
        <div className="post-boosted-tag">
          <Rocket size={13} />
          <span>Boosted</span>
        </div>
      )}

      <PostHeader
        authorName={post.authorName}
        authorUsername={post.authorUsername}
        authorAvatar={post.authorAvatar}
        authorTier={post.authorTier}
        authorLevel={post.authorLevel}
        createdAt={post.createdAt}
        isOwnPost={isOwnPost}
        isFollowing={isFollowing}
        onFollow={handleFollow}
        onShare={handleShare}
        onDelete={handleDelete}
      />

      <PostContent
        text={post.text}
        image={post.image}
        authorName={post.authorName}
        onOpenImage={() => setLightboxOpen(true)}
      />

      <PostRewardStrip
        rewardEarned={rewardEarned}
        dailyDoneCount={dailyDoneCount}
        dailyMax={dailyMax}
      />

      <PostActions
        isLiked={post.isLiked}
        likesCount={post.likesCount}
        commentsCount={post.commentsCount}
        sharesCount={post.sharesCount}
        onLike={handleLike}
        onToggleComments={() => setCommentsOpen((prev) => !prev)}
        onShare={handleShare}
      />

      {post.likedBy.length > 0 && (
        <div className="liked-by-bar">
          <span>Liked by</span>
          <button
            type="button"
            className="liked-by-btn"
            onClick={() => setLikesModalOpen(true)}
          >
            @{post.likedBy[post.likedBy.length - 1].username}
            {post.likedBy.length > 1
              ? ` and ${post.likedBy.length - 1} other${post.likedBy.length - 1 === 1 ? '' : 's'}`
              : ''}
          </button>
        </div>
      )}

      {commentsOpen && (
        <CommentsDrawer
          comments={post.comments}
          isAuthenticated={isAuthenticated}
          currentUserId={user?.id}
          postAuthorId={post.authorId}
          submitting={commentSubmitting}
          onSubmitComment={handleCommentSubmit}
          onEditComment={handleEditComment}
          onDeleteComment={handleDeleteComment}
        />
      )}

      <LikesModal
        isOpen={likesModalOpen}
        likedBy={post.likedBy}
        onClose={() => setLikesModalOpen(false)}
      />

      <ShareModal
        isOpen={shareModalOpen}
        post={post}
        shareUrl={shareUrl}
        onClose={() => setShareModalOpen(false)}
        onShareConfirmed={recordShare}
      />

      {lightboxOpen && post.image && (
        <ImageLightbox
          src={post.image}
          alt={`Post by ${post.authorName}`}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </article>
  );
});

export default PostCard;
