import { useState, useEffect } from 'react';
import { Fab, Zoom, useTheme, alpha } from '@mui/material';
import { KeyboardArrowUp as KeyboardArrowUpIcon } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

/**
 * ScrollToTop Component
 * زر احترافي للانتقال إلى أعلى الصفحة
 */
const ScrollToTop = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);

  // التحقق من موضع التمرير
  useEffect(() => {
    const toggleVisibility = () => {
      // إظهار الزر عندما يكون المستخدم قد مرر أكثر من 300px
      if (window.pageYOffset > 300) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', toggleVisibility);

    return () => {
      window.removeEventListener('scroll', toggleVisibility);
    };
  }, []);

  // الانتقال إلى أعلى الصفحة بسلاسة
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <Zoom in={isVisible}>
      <Fab
        onClick={scrollToTop}
        size="medium"
        aria-label={t('الانتقال إلى أعلى الصفحة')}
        sx={{
          position: 'fixed',
          bottom: 32,
          left: 32,
          zIndex: 1000,
          bgcolor: theme.palette.primary.main,
          color: 'white',
          boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.4)}`,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            bgcolor: theme.palette.primary.dark,
            transform: 'translateY(-4px) scale(1.1)',
            boxShadow: `0 12px 32px ${alpha(theme.palette.primary.main, 0.6)}`,
          },
          '&:active': {
            transform: 'translateY(-2px) scale(1.05)',
          },
          // تصميم احترافي مع gradient
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          // تأثير glassmorphism
          backdropFilter: 'blur(10px)',
          border: `1px solid ${alpha(theme.palette.primary.light, 0.3)}`,
        }}
      >
        <KeyboardArrowUpIcon />
      </Fab>
    </Zoom>
  );
};

export default ScrollToTop;
