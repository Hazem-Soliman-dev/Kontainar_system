import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

/**
 * ScrollManager Component
 * Handles scroll behavior during navigation.
 * - On PUSH/REPLACE (New Page): Scrolls to Top (0,0).
 * - On POP (Back/Forward): Does nothing (allows Browser default or ScrollRestoration to handle it).
 */
const ScrollManager = () => {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();
  // Keep track of previous path to force scroll only on actual path changes if needed,
  // but pathname dependency is usually enough.

  useEffect(() => {
    // Only scroll to top if the navigation type is PUSH or REPLACE
    // POP is used for back/forward navigation, where we want to restore position
    if (navigationType !== 'POP') {
      // Use standard window scroll
      // 'instant' behavior avoids weird smooth scroll lag during navigation
      window.scrollTo(0, 0);
    }
  }, [pathname, navigationType]);

  return null;
};

export default ScrollManager;
