import { useState, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { authAPI } from './services/api';
import { useDebounce } from './hooks/useDebounce';
import { useFeed } from './hooks/useFeed';
import { useToast } from './hooks/useToast';
import ErrorBoundary from './components/ErrorBoundary';
import TopHeader from './components/layout/TopHeader';
import SearchBar from './components/layout/SearchBar';
import BottomNav from './components/layout/BottomNav';
import DesktopLeftRail from './components/layout/DesktopLeftRail';
import DesktopRightRail from './components/layout/DesktopRightRail';
import RewardsCard from './components/rewards/RewardsCard';
import CreatePost from './components/composer/CreatePost';
import FilterTabs from './components/feed/FilterTabs';
import FeedList from './components/feed/FeedList';
import Toast from './components/ui/Toast';

// Lazy-load AuthModal to keep initial bundle minimal
const AuthModal = lazy(() => import('./components/auth/AuthModal'));

function SocialApp() {
  const { user } = useAuth();
  const [filter, setFilter] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [authModal, setAuthModal] = useState({ open: false, mode: 'login' });

  const debouncedSearch = useDebounce(searchInput.trim(), 320);
  const { toast, showToast } = useToast();

  const composerTextareaRef = useRef(null);
  const rewardsRef = useRef(null);

  const {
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
  } = useFeed({
    filter,
    search: debouncedSearch,
    userId: user?.id,
  });

  useEffect(() => {
    const controller = new AbortController();
    authAPI
      .suggested(controller.signal)
      .then((res) => setSuggestedUsers(res.users || []))
      .catch((err) => {
        if (err.name !== 'AbortError') setSuggestedUsers([]);
      });
    return () => controller.abort();
  }, [user?.id]);

  const handleOpenAuth = useCallback((mode = 'login') => {
    setAuthModal({ open: true, mode });
  }, []);

  const handleCloseAuth = useCallback(() => {
    setAuthModal((prev) => ({ ...prev, open: false }));
  }, []);

  const handleFocusComposer = useCallback(() => {
    composerTextareaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    composerTextareaRef.current?.focus();
  }, []);

  const handleFocusRewards = useCallback(() => {
    rewardsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  return (
    <div className="app-shell">
      <TopHeader onOpenAuth={handleOpenAuth} onFocusRewards={handleFocusRewards} />

      <div className="app-layout">
        <DesktopLeftRail
          onSelectProfile={() => handleOpenAuth('login')}
          onFocusComposer={handleFocusComposer}
          onFocusRewards={handleFocusRewards}
        />

        <main className="feed-column">
          <SearchBar
            value={searchInput}
            onChange={setSearchInput}
            onOpenAuth={handleOpenAuth}
          />

          <div ref={rewardsRef}>
            <RewardsCard onFocusComposer={handleFocusComposer} />
          </div>

          <CreatePost
            textareaRef={composerTextareaRef}
            onPostCreated={prependPost}
            onRequireAuth={handleOpenAuth}
            onToast={showToast}
          />

          <FilterTabs activeFilter={filter} onChange={setFilter} />

          <FeedList
            posts={posts}
            suggestedUsers={suggestedUsers}
            pagination={pagination}
            loading={loading}
            loadingMore={loadingMore}
            error={error}
            appliedSearch={debouncedSearch}
            onRetry={retry}
            onLoadMore={loadMore}
            onFocusComposer={handleFocusComposer}
            onUpdatePost={updatePost}
            onDeletePost={removePost}
            onRequireAuth={handleOpenAuth}
            onToast={showToast}
          />
        </main>

        <DesktopRightRail
          suggestedUsers={suggestedUsers}
          onRequireAuth={handleOpenAuth}
          onToast={showToast}
        />
      </div>

      <BottomNav
        onSelectProfile={() => handleOpenAuth('login')}
        onFocusRewards={handleFocusRewards}
      />

      {authModal.open && (
        <Suspense fallback={null}>
          <AuthModal
            initialMode={authModal.mode}
            onClose={handleCloseAuth}
            onSuccess={showToast}
          />
        </Suspense>
      )}

      <Toast message={toast} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SocialApp />
      </AuthProvider>
    </ErrorBoundary>
  );
}
