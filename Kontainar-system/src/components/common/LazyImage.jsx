import React, { useState, useRef, useCallback, memo } from 'react';
import {
  CardMedia,
  Skeleton,
  Box,
} from '@mui/material';

/**
 * LazyImage Component
 * Lazy loading image with intersection observer, placeholder, and skeleton
 */

const LazyImage = memo(({
  src,
  alt,
  width,
  height,
  sx = {},
  objectFit = 'cover',
  placeholderSrc,
  onError,
  ...props
}) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [hasError, setHasError] = useState(false);
  const imgRef = useRef(null);

  // Intersection Observer for lazy loading
  const observerRef = useCallback((node) => {
    if (!node) return;
    
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: '100px',
        threshold: 0.01,
      }
    );
    
    observer.observe(node);
    
    return () => observer.disconnect();
  }, []);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const handleError = (e) => {
    setHasError(true);
    if (onError) {
      onError(e);
    }
  };

  const placeholderImage = placeholderSrc || `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${width || 400}' height='${height || 300}'%3E%3Crect width='100%25' height='100%25' fill='%23f1f5f9'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%2394a3b8' font-family='sans-serif' font-size='14'%3ELoading...%3C/text%3E%3C/svg%3E`;

  return (
    <Box
      ref={observerRef}
      sx={{
        position: 'relative',
        width: width || '100%',
        height: height || 'auto',
        overflow: 'hidden',
        ...sx,
      }}
      {...props}
    >
      {/* Skeleton placeholder while loading */}
      {!isLoaded && (
        <Skeleton
          variant="rectangular"
          animation="wave"
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
          }}
        />
      )}

      {/* Actual image - only load when in view */}
      {isInView && (
        <CardMedia
          component="img"
          ref={imgRef}
          src={hasError ? placeholderImage : src}
          alt={alt}
          onLoad={handleLoad}
          onError={handleError}
          sx={{
            width: '100%',
            height: '100%',
            objectFit,
            opacity: isLoaded ? 1 : 0,
            transition: 'opacity 0.3s ease',
          }}
        />
      )}
    </Box>
  );
});

LazyImage.displayName = 'LazyImage';

export default LazyImage;
