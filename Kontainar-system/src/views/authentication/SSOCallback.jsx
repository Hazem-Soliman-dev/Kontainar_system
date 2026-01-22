import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Box, Typography, CircularProgress, Alert } from '@mui/material';

const API_URL = import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL || 'https://kontainar.com/api';

/**
 * SSO Callback Component
 *
 * Handles SSO authentication from Hub:
 * 1. Extracts sso_token from URL
 * 2. Sends to backend for verification
 * 3. Stores auth token
 * 4. Redirects to appropriate dashboard
 */
const SSOCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('Authenticating...');

  useEffect(() => {
    const handleSSO = async () => {
      const ssoToken = searchParams.get('sso_token');

      if (!ssoToken) {
        setError('No SSO token provided. Please login through the Hub.');
        return;
      }

      try {
        setStatus('Verifying SSO token...');

        const response = await fetch(`${API_URL}/auth/sso`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({ sso_token: ssoToken }),
        });

        const data = await response.json();

        if (data.success) {
          const { token, user, redirect } = data.data;

          // Store auth token (using same key as auth.js)
          localStorage.setItem('auth_token', token);
          localStorage.setItem('user', JSON.stringify(user));

          setStatus('Authentication successful! Redirecting...');

          // Determine redirect based on role if not provided by backend
          let targetRedirect = redirect;
          if (!targetRedirect) {
            if (user?.role === 'admin') {
              targetRedirect = '/admin';
            } else if (user?.role === 'trader') {
              targetRedirect =
                user?.is_main_store_admin === true ? '/main-store/dashboard' : '/sub-stores';
            } else if (user?.role === 'supplier') {
              targetRedirect = '/supplier/dashboard';
            } else {
              targetRedirect = '/';
            }
          }

          // Small delay for user feedback
          setTimeout(() => {
            navigate(targetRedirect);
          }, 500);
        } else {
          setError(data.message || 'SSO authentication failed');
        }
      } catch (err) {
        // eslint-disable-next-line no-console
        console.error('[SSO] Error:', err);
        const message = err.message || 'Authentication failed';
        setError(message);
      }
    };

    handleSSO();
  }, [searchParams, navigate]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        fontFamily: "'Cairo', sans-serif",
      }}
    >
      <Box
        sx={{
          bgcolor: 'white',
          borderRadius: 3,
          p: 4,
          textAlign: 'center',
          maxWidth: 400,
          boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
        }}
      >
        {error ? (
          <>
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
            <Typography variant="body2" color="text.secondary">
              الرجاء العودة إلى Hub والمحاولة مرة أخرى
              <br />
              Please return to Hub and try again
            </Typography>
          </>
        ) : (
          <>
            <CircularProgress size={48} sx={{ mb: 2, color: '#667eea' }} />
            <Typography variant="h6" sx={{ mb: 1 }}>
              {status}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              جاري تسجيل الدخول...
            </Typography>
          </>
        )}
      </Box>
    </Box>
  );
};

export default SSOCallback;
