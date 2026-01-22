import React, { useState } from 'react';
import { Button, Stack, CircularProgress } from '@mui/material';
import { IconBrandGoogle } from '@tabler/icons-react';
import authAPI from '../../../api/auth';

const AuthSocialButtons = () => {
  const [loading, setLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await authAPI.googleRedirect();
    } catch (error) {
      console.error('Google login error:', error);
      setLoading(false);
    }
  };

  return (
    <Stack direction="row" justifyContent="center" spacing={2} mt={3}>
      <Button
        variant="outlined"
        fullWidth
        onClick={handleGoogleLogin}
        disabled={loading}
        startIcon={loading ? <CircularProgress size={20} /> : <IconBrandGoogle size={20} />}
        sx={{
          py: 1.5,
          borderColor: '#db4437',
          color: '#db4437',
          '&:hover': {
            borderColor: '#c23321',
            backgroundColor: 'rgba(219, 68, 55, 0.04)',
          },
        }}
      >
        {loading ? 'جاري التحميل...' : 'تسجيل الدخول بحساب Google'}
      </Button>
    </Stack>
  );
};

export default AuthSocialButtons;
