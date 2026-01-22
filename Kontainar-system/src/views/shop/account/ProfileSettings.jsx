import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Stack,
  Button,
  TextField,
  Grid,
  Divider,
  Alert,
  Switch,
  useTheme,
  Avatar,
  IconButton,
  Tabs,
  Tab,
  CircularProgress,
  InputAdornment,
  Paper,
  alpha,
} from '@mui/material';
import {
  Save as SaveIcon,
  Person as PersonIcon,
  Notifications as NotificationsIcon,
  Security as SecurityIcon,
  PhotoCamera as PhotoCameraIcon,
  Visibility,
  VisibilityOff,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';
import * as shopApi from '../../../services/shopApi.js';
import { authAPI } from '../../../api/auth.js';
import { useTranslation } from 'react-i18next';

/**
 * ProfileSettings
 * صفحة إعدادات الحساب بتصميم عصري
 */

const ProfileSettings = () => {
  const theme = useTheme();
  const { t } = useTranslation();
  const [tabValue, setTabValue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  // States
  const [profileData, setProfileData] = useState({ name: '', email: '', phone: '', avatar: null });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [notifications, setNotifications] = useState({
    email_orders: true,
    email_promotions: true,
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  // Load Data
  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await shopApi.getProfile();
      if (response.profile) {
        setProfileData({
          name: response.profile.name || '',
          email: response.profile.email || '',
          phone: response.profile.phone || '',
          avatar: response.profile.avatar || null,
        });
        setNotifications(response.profile.notification_preferences || notifications);
      }
    } catch (e) {
      if (import.meta.env.DEV) {
        setProfileData({
          name: 'أسامة محمد',
          email: 'osama@example.com',
          phone: '0551234567',
          avatar:
            'https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=200&q=80',
        });
      } else {
        setError(t('حدث خطأ في تحميل البيانات'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await shopApi.updateProfile({
        name: profileData.name,
        phone: profileData.phone,
        notification_preferences: notifications,
      });
      setSuccess(t('تم حفظ التغييرات بنجاح'));
      // Update Local Storage
      const stored = authAPI.getStoredUser();
      if (stored) {
        localStorage.setItem(
          'user',
          JSON.stringify({ ...stored, name: profileData.name, phone: profileData.phone }),
        );
        window.dispatchEvent(new Event('storage'));
      }
    } catch (e) {
      setError(e.message || t('فشل الحفظ'));
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordUpdate = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError(t('كلمات المرور غير متطابقة'));
      return;
    }
    setSaving(true);
    try {
      await shopApi.updatePassword(passwordData);
      setSuccess(t('تم تغيير كلمة المرور'));
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (e) {
      setError(e.message || t('فشل التغيير'));
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );

  return (
    <Box sx={{ minHeight: '80vh' }}>
      {/* Header */}
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        justifyContent="space-between"
        alignItems="center"
        mb={6}
      >
        <Box>
          <Typography variant="h4" fontWeight={900} gutterBottom>
            {t('الإعدادات')}
          </Typography>
          <Typography color="text.secondary">
            {t('التحكم في ملفك الشخصي وتفضيلات الحساب')}
          </Typography>
        </Box>
        <Button
          color="error"
          variant="outlined"
          startIcon={<LogoutIcon />}
          sx={{ borderRadius: 999 }}
        >
          {t('تسجيل الخروج')}
        </Button>
      </Stack>

      <Grid container spacing={4}>
        {/* Sidebar Tabs */}
        <Grid size={{ xs: 12, md: 3 }}>
          <Paper sx={{ borderRadius: 4, overflow: 'hidden' }}>
            <Tabs
              orientation="vertical"
              value={tabValue}
              onChange={(_, v) => setTabValue(v)}
              sx={{
                '& .MuiTab-root': {
                  alignItems: 'flex-start',
                  minHeight: 60,
                  px: 4,
                  fontSize: '1rem',
                  fontWeight: 700,
                },
                '& .Mui-selected': {
                  bgcolor: alpha(theme.palette.primary.main, 0.05),
                  borderRight: `4px solid ${theme.palette.primary.main}`,
                },
              }}
            >
              <Tab icon={<PersonIcon />} iconPosition="start" label={t('الملف الشخصي')} />
              <Tab icon={<SecurityIcon />} iconPosition="start" label={t('الأمان وكلمة المرور')} />
              <Tab icon={<NotificationsIcon />} iconPosition="start" label={t('الإشعارات')} />
            </Tabs>
          </Paper>
        </Grid>

        {/* Content Area */}
        <Grid size={{ xs: 12, md: 9 }}>
          {success && (
            <Alert severity="success" sx={{ mb: 3 }}>
              {success}
            </Alert>
          )}
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {/* Profile Tab */}
          {tabValue === 0 && (
            <Paper sx={{ p: 4, borderRadius: 4 }}>
              <Stack direction="row" alignItems="center" spacing={4} mb={6}>
                <Box sx={{ position: 'relative' }}>
                  <Avatar
                    src={profileData.avatar}
                    sx={{
                      width: 100,
                      height: 100,
                      border: `4px solid ${theme.palette.background.paper}`,
                      boxShadow: theme.shadows[4],
                    }}
                  />
                  <IconButton
                    size="small"
                    color="primary"
                    sx={{
                      catch: 'center',
                      position: 'absolute',
                      bottom: 0,
                      right: 0,
                      bgcolor: 'background.paper',
                      boxShadow: 2,
                      '&:hover': { bgcolor: 'grey.100' },
                    }}
                  >
                    <PhotoCameraIcon fontSize="small" />
                  </IconButton>
                </Box>
                <Box>
                  <Typography variant="h5" fontWeight={800}>
                    {profileData.name}
                  </Typography>
                  <Typography color="text.secondary">{profileData.email}</Typography>
                </Box>
              </Stack>

              <Grid container spacing={3}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label={t('الاسم الكامل')}
                    fullWidth
                    value={profileData.name}
                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonIcon color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label={t('البريد الإلكتروني')}
                    fullWidth
                    disabled
                    value={profileData.email}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailIcon color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    label={t('رقم الهاتف')}
                    fullWidth
                    value={profileData.phone}
                    onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PhoneIcon color="action" />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
              </Grid>

              <Box sx={{ mt: 4, display: 'flex', justifySelf: 'flex-end' }}>
                <Button
                  variant="contained"
                  size="large"
                  startIcon={saving ? <CircularProgress size={20} color="inherit" /> : <SaveIcon />}
                  onClick={handleSaveProfile}
                  sx={{ borderRadius: 999, px: 6 }}
                  disabled={saving}
                >
                  {t('حفظ التعديلات')}
                </Button>
              </Box>
            </Paper>
          )}

          {/* Security Tab */}
          {tabValue === 1 && (
            <Paper sx={{ p: 4, borderRadius: 4 }}>
              <Typography variant="h6" fontWeight={800} mb={4}>
                {t('تغيير كلمة المرور')}
              </Typography>
              <Stack spacing={3} maxWidth={600}>
                <TextField
                  label={t('كلمة المرور الحالية')}
                  type={showPasswords.current ? 'text' : 'password'}
                  fullWidth
                  value={passwordData.currentPassword}
                  onChange={(e) =>
                    setPasswordData({ ...passwordData, currentPassword: e.target.value })
                  }
                  InputProps={{
                    endAdornment: (
                      <IconButton
                        onClick={() =>
                          setShowPasswords({ ...showPasswords, current: !showPasswords.current })
                        }
                      >
                        {showPasswords.current ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    ),
                  }}
                />
                <TextField
                  label={t('كلمة المرور الجديدة')}
                  type={showPasswords.new ? 'text' : 'password'}
                  fullWidth
                  value={passwordData.newPassword}
                  onChange={(e) =>
                    setPasswordData({ ...passwordData, newPassword: e.target.value })
                  }
                />
                <TextField
                  label={t('تأكيد كلمة المرور')}
                  type={showPasswords.confirm ? 'text' : 'password'}
                  fullWidth
                  value={passwordData.confirmPassword}
                  onChange={(e) =>
                    setPasswordData({ ...passwordData, confirmPassword: e.target.value })
                  }
                />
                <Button
                  variant="contained"
                  size="large"
                  onClick={handlePasswordUpdate}
                  sx={{ borderRadius: 999, alignSelf: 'flex-start', px: 6 }}
                  disabled={saving}
                >
                  {t('تحديث كلمة المرور')}
                </Button>
              </Stack>
            </Paper>
          )}

          {/* Notifications Tab */}
          {tabValue === 2 && (
            <Paper sx={{ p: 4, borderRadius: 4 }}>
              <Typography variant="h6" fontWeight={800} mb={4}>
                {t('تفضيلات الإشعارات')}
              </Typography>
              <Stack spacing={3}>
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography fontWeight={700}>{t('إشعارات الطلبات (بريد إلكتروني)')}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {t('احصل على تحديثات حول حالة طلباتك')}
                    </Typography>
                  </Box>
                  <Switch
                    checked={notifications.email_orders}
                    onChange={(e) =>
                      setNotifications({ ...notifications, email_orders: e.target.checked })
                    }
                  />
                </Stack>
                <Divider />
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography fontWeight={700}>{t('العروض والخصومات')}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {t('كن أول من يعلم عن العروض المميزة')}
                    </Typography>
                  </Box>
                  <Switch
                    checked={notifications.email_promotions}
                    onChange={(e) =>
                      setNotifications({ ...notifications, email_promotions: e.target.checked })
                    }
                  />
                </Stack>

                <Box sx={{ mt: 4 }}>
                  <Button
                    variant="contained"
                    onClick={handleSaveProfile}
                    disabled={saving}
                    sx={{ borderRadius: 999, px: 6 }}
                  >
                    {t('حفظ التفضيلات')}
                  </Button>
                </Box>
              </Stack>
            </Paper>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default ProfileSettings;
