import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Alert, CircularProgress, Snackbar } from '@mui/material';
import { Link } from 'react-router-dom';

import CustomTextField from '../../../components/theme-elements/CustomTextField.jsx';
import CustomFormLabel from '../../../components/theme-elements/CustomFormLabel.jsx';
import { Stack } from '@mui/system';
import authAPI from '../../../api/auth';
import AuthSocialButtons from './AuthSocialButtons.jsx';

const AuthRegister = ({ title, subtitle, subtext }) => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successSnackbar, setSuccessSnackbar] = useState({ open: false, message: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!name || !email || !password || !passwordConfirmation) {
        setError('يرجى إدخال جميع الحقول');
        setLoading(false);
        return;
      }

      if (password !== passwordConfirmation) {
        setError('كلمة المرور وتأكيد كلمة المرور غير متطابقين');
        setLoading(false);
        return;
      }

      if (password.length < 8) {
        setError('كلمة المرور يجب أن تكون 8 أحرف على الأقل');
        setLoading(false);
        return;
      }

      const response = await authAPI.register(name, email, password, passwordConfirmation);

      if (response.success) {
        // إظهار رسالة النجاح
        setSuccessSnackbar({
          open: true,
          message: 'تم إنشاء الحساب وتسجيل الدخول بنجاح',
        });

        // الانتقال إلى الصفحة الرئيسية بعد 2 ثانية
        setTimeout(() => {
          navigate('/');
          window.location.reload();
        }, 2000);
      } else {
        setError(response.message || 'حدث خطأ أثناء إنشاء الحساب');
        setLoading(false);
      }
    } catch (err) {
      setError(err.message || 'حدث خطأ أثناء إنشاء الحساب');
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

      <Box mt={2} mb={1}>
        <Stack direction="row" alignItems="center" spacing={1}>
          <Box sx={{ flex: 1, bgcolor: 'divider' }} />
          <Typography variant="body2" color="text.secondary" px={2}>
            أو
          </Typography>
          <Box sx={{ flex: 1, bgcolor: 'divider' }} />
        </Stack>
      </Box>

      <form onSubmit={handleSubmit}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        <Stack mb={3}>
          <Box>
            <CustomFormLabel htmlFor="name">الاسم</CustomFormLabel>
            <CustomTextField
              id="name"
              variant="outlined"
              fullWidth
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              disabled={loading}
            />
          </Box>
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
          <Box>
            <CustomFormLabel htmlFor="passwordConfirmation">تأكيد كلمة المرور</CustomFormLabel>
            <CustomTextField
              id="passwordConfirmation"
              type="password"
              variant="outlined"
              fullWidth
              value={passwordConfirmation}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              required
              disabled={loading}
            />
          </Box>
        </Stack>
        <Button
          color="primary"
          variant="contained"
          size="large"
          fullWidth
          type="submit"
          disabled={loading}
        >
          {loading ? <CircularProgress size={24} /> : 'إنشاء حساب'}
        </Button>
      </form>

      <Snackbar
        open={successSnackbar.open}
        autoHideDuration={5000}
        onClose={() => setSuccessSnackbar({ ...successSnackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          severity="success"
          onClose={() => setSuccessSnackbar({ ...successSnackbar, open: false })}
        >
          {successSnackbar.message}
        </Alert>
      </Snackbar>

      {subtitle}
    </>
  );
};

export default AuthRegister;
