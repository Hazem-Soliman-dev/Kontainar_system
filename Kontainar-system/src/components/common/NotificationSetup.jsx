import { useEffect, useState } from 'react';
import { Snackbar, Alert } from '@mui/material';
import echo from '../../services/echo';
import { useTranslation } from 'react-i18next';

const NotificationSetup = () => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [severity, setSeverity] = useState('info');

  useEffect(() => {
    // Listen for OrderStatusUpdated event on a private channel for the user
    // The channel name usually includes the user ID.
    // We need to get the user ID from auth/profile.
    // For now, let's assume we store user ID in localStorage or context.
    const userId = JSON.parse(localStorage.getItem('user'))?.id;

    if (userId) {
      const channel = echo.private(`App.Models.User.${userId}`);

      channel.listen('OrderStatusUpdated', (e) => {
        setMessage(`${t('تحديث حالة الطلب')}: ${e.order.status}`);
        setSeverity('info');
        setOpen(true);
      });

      channel.listen('NotificationEvent', (e) => {
        setMessage(e.message);
        setSeverity('success');
        setOpen(true);
      });

      return () => {
        channel.stopListening('OrderStatusUpdated');
        channel.stopListening('NotificationEvent');
        echo.leave(`App.Models.User.${userId}`);
      };
    }
  }, [t]);

  const handleClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setOpen(false);
  };

  return (
    <Snackbar
      open={open}
      autoHideDuration={6000}
      onClose={handleClose}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
    >
      <Alert onClose={handleClose} severity={severity} sx={{ width: '100%' }}>
        {message}
      </Alert>
    </Snackbar>
  );
};

export default NotificationSetup;
