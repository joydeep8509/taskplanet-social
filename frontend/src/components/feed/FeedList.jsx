import { useInfiniteScroll } from '../../hooks/useInfiniteScroll';
import PostCard from './PostCard';
import SuggestedUsers from '../community/SuggestedUsers';
import PostSkeleton from '../ui/PostSkeleton';
import EmptyState from '../ui/EmptyState';

export default function FeedList({
  posts,
  suggestedUsers,
  pagination,
  loading,
  loadingMore,
  error,
  appliedSearch,
  onRetry,
  onLoadMore,
  onFocusComposer,
  onUpdatePost,
  onDeletePost,
  onRequireAuth,
  onToast,
}) {
  const sentinelRef = useInfiniteScroll({
    hasMore: pagination.hasMore,
    isLoading: loading || loadingMore,
    onLoadMore,
  });

  if (loading) {
    return (
      <>
        <PostSkeleton />
        <PostSkeleton />
      </>
    );
  }

  if (error) {
    return (
      <EmptyState
        title="Could not load the social feed"
        description={error}
        actionLabel="Retry"
        onAction={onRetry}
      />
    );
  }

  if (posts.length === 0) {
    return (
      <EmptyState
        title="No posts yet"
        description={
          appliedSearch
            ? `No posts matched "${appliedSearch}".`
            : 'Be the first to share an update and earn +100 Points!'
        }
        actionLabel="Create First Post"
        onAction={onFocusComposer}
      />
    );
  }

  return (
    <>
      {posts.map((post, index) => (
        <div key={post.id} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <PostCard
            post={post}
            onUpdatePost={onUpdatePost}
            onDeletePost={onDeletePost}
            onRequireAuth={onRequireAuth}
            onToast={onToast}
          />
          {index === 1 && suggestedUsers.length > 0 && (
            <SuggestedUsers
              users={suggestedUsers}
              variant="carousel"
              onRequireAuth={onRequireAuth}
              onToast={onToast}
            />
          )}
        </div>
      ))}

      <div ref={sentinelRef} className="pagination-bar">
        <span className="pagination-meta">
          Showing {posts.length} of {pagination.total} posts
        </span>
        {pagination.hasMore && (
          <button
            type="button"
            className="btn-outline"
            disabled={loadingMore}
            onClick={onLoadMore}
          >
            {loadingMore ? 'Loading more...' : 'Load More Posts'}
          </button>
        )}
      </div>
    </>
  );
}
