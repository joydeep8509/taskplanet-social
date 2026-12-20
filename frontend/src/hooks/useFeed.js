import { useState, useEffect, useCallback, useRef } from 'react';
import { postsAPI } from '../services/api';

const PAGE_LIMIT = 8;

/**
 * Manages paginated social feed state with AbortController cancellation
 * to prevent stale race conditions during rapid tab/search switching.
 */
export function useFeed({ filter, search, userId }) {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ hasMore: false, total: 0 });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');

  const abortRef = useRef(null);

  const fetchPosts = useCallback(
    async ({ targetPage = 1, append = false } = {}) => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
      const controller = new AbortController();
      abortRef.current = controller;

      if (append) {
        setLoadingMore(true);
      } else {
        setLoading(true);
        setError('');
      }

      try {
        const res = await postsAPI.list({
          page: targetPage,
          limit: PAGE_LIMIT,
          filter,
          search,
          signal: controller.signal,
        });

        setPosts((prev) => (append ? [...prev, ...res.posts] : res.posts));
        setPagination(res.pagination);
        setPage(targetPage);
      } catch (err) {
        if (err.name === 'AbortError') return;
        setError(err.message || 'Unable to load posts. Ensure the backend server is running.');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setLoadingMore(false);
        }
      }
    },
    [filter, search]
  );

  useEffect(() => {
    fetchPosts({ targetPage: 1, append: false });
    return () => abortRef.current?.abort();
  }, [fetchPosts, userId]);

  const loadMore = useCallback(() => {
    if (!pagination.hasMore || loadingMore || loading) return;
    fetchPosts({ targetPage: page + 1, append: true });
  }, [fetchPosts, pagination.hasMore, loadingMore, loading, page]);

  const prependPost = useCallback((newPost) => {
    setPosts((prev) => [newPost, ...prev]);
    setPagination((prev) => ({ ...prev, total: (prev.total || 0) + 1 }));
  }, []);

  const updatePost = useCallback((updatedPost) => {
    setPosts((prev) => prev.map((item) => (item.id === updatedPost.id ? updatedPost : item)));
  }, []);

  const removePost = useCallback((postId) => {
    setPosts((prev) => prev.filter((item) => item.id !== postId));
    setPagination((prev) => ({ ...prev, total: Math.max(0, (prev.total || 1) - 1) }));
  }, []);

  const retry = useCallback(() => {
    fetchPosts({ targetPage: 1, append: false });
  }, [fetchPosts]);

  return {
    posts,
    pagination,
    loading,
    loadingMore,
    error,
    loadMore,
    prependPost,
    updatePost,
    removePost,
    retry,
  };
}
