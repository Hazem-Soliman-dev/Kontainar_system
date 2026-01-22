import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Box,
  CircularProgress,
  Typography,
  Button,
} from '@mui/material';
import { Refresh as RefreshIcon } from '@mui/icons-material';

/**
 * InfiniteScroll Component
 * Provides infinite scrolling or load more button functionality
 */

const InfiniteScroll = ({
  children,
  hasMore,
  loadMore,
  loading = false,
  error = null,
  mode = 'scroll', // 'scroll' or 'button'
  threshold = 200,
  loadingText = 'جاري التحميل...',
  loadMoreText = 'تحميل المزيد',
  noMoreText = 'لا توجد منتجات أخرى',
  retryText = 'إعادة المحاولة',
}) => {
  const observerRef = useRef(null);
  const loadMoreRef = useRef(null);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    if (mode !== 'scroll' || !hasMore || loading) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          loadMore();
        }
      },
      {
        rootMargin: `${threshold}px`,
        threshold: 0.1,
      }
    );

    if (loadMoreRef.current) {
      observer.observe(loadMoreRef.current);
    }

    observerRef.current = observer;

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [hasMore, loading, loadMore, mode, threshold]);

  const handleLoadMore = useCallback(() => {
    if (!loading && hasMore) {
      loadMore();
    }
  }, [loading, hasMore, loadMore]);

  return (
    <Box>
      {children}

      {/* Load More Trigger / Button */}
      <Box
        ref={loadMoreRef}
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          py: 4,
          minHeight: 80,
        }}
      >
        {loading && (
          <Box sx={{ textAlign: 'center' }}>
            <CircularProgress size={32} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {loadingText}
            </Typography>
          </Box>
        )}

        {!loading && error && (
          <Box sx={{ textAlign: 'center' }}>
            <Typography variant="body2" color="error" sx={{ mb: 1 }}>
              {error}
            </Typography>
            <Button
              variant="outlined"
              size="small"
              startIcon={<RefreshIcon />}
              onClick={handleLoadMore}
              sx={{ borderRadius: 999 }}
            >
              {retryText}
            </Button>
          </Box>
        )}

        {!loading && !error && hasMore && mode === 'button' && (
          <Button
            variant="outlined"
            onClick={handleLoadMore}
            sx={{
              borderRadius: 999,
              px: 4,
              py: 1,
              textTransform: 'none',
              fontWeight: 600,
            }}
          >
            {loadMoreText}
          </Button>
        )}

        {!loading && !error && !hasMore && (
          <Typography variant="body2" color="text.secondary">
            {noMoreText}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default InfiniteScroll;
