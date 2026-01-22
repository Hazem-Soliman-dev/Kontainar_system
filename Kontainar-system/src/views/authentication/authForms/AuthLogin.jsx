import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  FormGroup,
  FormControlLabel,
  Button,
  Stack,
  Divider,
  Alert,
  CircularProgress,
} from '@mui/material';
import { Link } from 'react-router-dom';

import CustomCheckbox from '../../../components/theme-elements/CustomCheckbox.jsx';
import CustomTextField from '../../../components/theme-elements/CustomTextField.jsx';
import CustomFormLabel from '../../../components/theme-elements/CustomFormLabel.jsx';

import authAPI from '../../../api/auth';
import AuthSocialButtons from './AuthSocialButtons.jsx';

const AuthLogin = ({ title, subtitle, subtext }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!email || !password) {
        setError('يرجى إدخال البريد الإلكتروني وكلمة المرور');
        setLoading(false);
        return;
      }

      const response = await authAPI.login(email, password);
      
      if (response.success) {
        const user = response.data?.user;
        
        // Super Admin and Admin stay on store (don't redirect to dashboard)
        if (user?.role === 'super_admin' || user?.role === 'admin') {
          // Stay on store - navigate to home
          navigate('/');
        } else if (user?.role === 'trader') {
          // Trader with is_main_store_admin goes to main store dashboard
          if (user?.is_main_store_admin === true) {
            navigate('/main-store/dashboard');
          } else {
            // Regular trader goes to sub-stores
            navigate('/sub-stores');
          }
        } else if (user?.role === 'supplier') {
          navigate('/supplier/dashboard');
        } else {
          // Customer or other roles go to home
          navigate('/');
        }
        
        // Reload to update state
        setTimeout(() => {
          window.location.reload();
        }, 500);
      } else {
        setError(response.message || 'حدث خطأ أثناء تسجيل الدخول');
        setLoading(false);
      }
    } catch (err) {
      setError(err.message || 'حدث خطأ أثناء تسجيل الدخول');
      setLoading(false);
    }
  };

  return (
  <>
    {title ? (
      <Typography fontWeight="700" variant="h3" mb={1}>
        {title}
      </Typography>
    ) : null}

    {subtext}

    <AuthSocialButtons />

    <Box mt={3} mb={2}>
      <Stack direction="row" alignItems="center" spacing={1}>
        <Box sx={{ flex: 1, height: '1px', bgcolor: 'divider' }} />
        <Typography variant="body2" color="text.secondary" px={2}>
          أو
        </Typography>
        <Box sx={{ flex: 1, height: '1px', bgcolor: 'divider' }} />
      </Stack>
    </Box>

    <form onSubmit={handleSubmit}>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Stack>
        <Box>
          <CustomFormLabel htmlFor="email">البريد الإلكتروني</CustomFormLabel>
          <CustomTextField
            id="email"
            type="email"
            variant="outlined"
            fullWidth
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={loading}
          />
        </Box>
        <Box>
          <CustomFormLabel htmlFor="password">كلمة المرور</CustomFormLabel>
          <CustomTextField
            id="password"
            type="password"
            variant="outlined"
            fullWidth
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={loading}
          />
        </Box>
        <Stack justifyContent="space-between" direction="row" alignItems="center" my={2}>
          <FormGroup>
            <FormControlLabel
              control={
                <CustomCheckbox
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
              }
              label="تذكر هذا الجهاز"
            />
          </FormGroup>
          <Typography
            component={Link}
            to="/auth/forgot-password"
            fontWeight="500"
            sx={{
              textDecoration: 'none',
              color: 'primary.main',
            }}
          >
            نسيت كلمة المرور؟
          </Typography>
        </Stack>
      </Stack>
      <Box>
        <Button
          color="primary"
          variant="contained"
          size="large"
          fullWidth
          type="submit"
          disabled={loading}
        >
          {loading ? <CircularProgress size={24} /> : 'تسجيل الدخول'}
        </Button>
      </Box>
    </form>
    {subtitle}
  </>
  );
};

export default AuthLogin;
