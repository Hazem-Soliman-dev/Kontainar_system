import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Alert,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  LinearProgress,
  Switch,
  FormControlLabel,
  Tabs,
  Tab,
  Card,
  CardContent,
  Divider,
  Stack,
} from '@mui/material';
import {
  Save as SaveIcon,
  Store as StoreIcon,
  Settings as SettingsIcon,
  Security as SecurityIcon,
  Notifications as NotificationsIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import PageContainer from '../../../../components/container/PageContainer';
import Breadcrumb from '../../../../layouts/shared/breadcrumb/Breadcrumb';

const BCrumb = [
  {
    to: '/main-store',
    title: 'الرئيسية',
  },
  {
    title: 'إعدادات المتاجر الفرعية',
  },
];

// Custom TabPanel component
const TabPanel = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
};

const SubstoresSettings = () => {
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [activeTab, setActiveTab] = useState(0);

  // Settings data
  const [settings, setSettings] = useState({
    general: {
      defaultCurrency: 'SAR',
      timezone: 'Asia/Riyadh',
      language: 'ar',
      dateFormat: 'dd/mm/yyyy',
      timeFormat: '24h',
      autoBackup: true,
      backupFrequency: 'daily',
      sessionTimeout: 30,
    },
    security: {
      requireLogin: true,
      twoFactorAuth: false,
      passwordExpiry: 90,
      maxLoginAttempts: 5,
      lockoutDuration: 15,
      sslRequired: true,
      auditLog: true,
    },
    notifications: {
      emailNotifications: true,
      smsNotifications: false,
      pushNotifications: true,
      orderAlerts: true,
      stockAlerts: true,
      paymentAlerts: true,
      systemAlerts: true,
    },
  });

  // تحميل الإعدادات من localStorage
  useEffect(() => {
    const loadSettings = () => {
      try {
        const stored = localStorage.getItem('subStoresSettings');
        if (stored) {
          const parsed = JSON.parse(stored);
          setSettings(parsed);
        }
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    };

    loadSettings();
  }, []);

  const currencies = [
    { value: 'SAR', label: 'ريال سعودي' },
    { value: 'USD', label: 'دولار أمريكي' },
    { value: 'EUR', label: 'يورو' },
    { value: 'AED', label: 'درهم إماراتي' },
  ];

  const timezones = [
    { value: 'Asia/Riyadh', label: 'الرياض (GMT+3)' },
    { value: 'Asia/Dubai', label: 'دبي (GMT+4)' },
    { value: 'Asia/Kuwait', label: 'الكويت (GMT+3)' },
    { value: 'Asia/Bahrain', label: 'البحرين (GMT+3)' },
  ];

  const languages = [
    { value: 'ar', label: 'العربية' },
    { value: 'en', label: 'English' },
  ];

  const dateFormats = [
    { value: 'dd/mm/yyyy', label: 'يوم/شهر/سنة' },
    { value: 'mm/dd/yyyy', label: 'شهر/يوم/سنة' },
    { value: 'yyyy-mm-dd', label: 'سنة-شهر-يوم' },
  ];

  const timeFormats = [
    { value: '12h', label: '12 ساعة (AM/PM)' },
    { value: '24h', label: '24 ساعة' },
  ];

  const backupFrequencies = [
    { value: 'hourly', label: 'كل ساعة' },
    { value: 'daily', label: 'يومياً' },
    { value: 'weekly', label: 'أسبوعياً' },
    { value: 'monthly', label: 'شهرياً' },
  ];

  const handleSave = () => {
    setLoading(true);

    try {
      localStorage.setItem('subStoresSettings', JSON.stringify(settings));
      setTimeout(() => {
        setLoading(false);
        setSnackbar({
          open: true,
          message: 'تم حفظ الإعدادات بنجاح',
          severity: 'success',
        });
      }, 1000);
    } catch (error) {
      console.error('Error saving settings:', error);
      setLoading(false);
      setSnackbar({
        open: true,
        message: 'حدث خطأ أثناء حفظ الإعدادات',
        severity: 'error',
      });
    }
  };

  const handleReset = () => {
    setSettings({
      general: {
        defaultCurrency: 'SAR',
        timezone: 'Asia/Riyadh',
        language: 'ar',
        dateFormat: 'dd/mm/yyyy',
        timeFormat: '24h',
        autoBackup: true,
        backupFrequency: 'daily',
        sessionTimeout: 30,
      },
      security: {
        requireLogin: true,
        twoFactorAuth: false,
        passwordExpiry: 90,
        maxLoginAttempts: 5,
        lockoutDuration: 15,
        sslRequired: true,
        auditLog: true,
      },
      notifications: {
        emailNotifications: true,
        smsNotifications: false,
        pushNotifications: true,
        orderAlerts: true,
        stockAlerts: true,
        paymentAlerts: true,
        systemAlerts: true,
      },
    });
    setSnackbar({
      open: true,
      message: 'تم إعادة تعيين الإعدادات',
      severity: 'info',
    });
  };

  return (
    <PageContainer title="إعدادات المتاجر الفرعية" description="إعدادات عامة للمتاجر الفرعية">
      <Breadcrumb title="إعدادات المتاجر الفرعية" items={BCrumb} />

      <Paper sx={{ mb: 3 }}>
        <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
          <Tab icon={<SettingsIcon />} label="عام" />
          <Tab icon={<SecurityIcon />} label="الأمان" />
          <Tab icon={<NotificationsIcon />} label="الإشعارات" />
        </Tabs>

        {/* General Settings */}
        <TabPanel value={activeTab} index={0}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>العملة الافتراضية</InputLabel>
                <Select
                  value={settings.general.defaultCurrency}
                  label="العملة الافتراضية"
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      general: { ...settings.general, defaultCurrency: e.target.value },
                    })
                  }
                >
                  {currencies.map((currency) => (
                    <MenuItem key={currency.value} value={currency.value}>
                      {currency.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>المنطقة الزمنية</InputLabel>
                <Select
                  value={settings.general.timezone}
                  label="المنطقة الزمنية"
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      general: { ...settings.general, timezone: e.target.value },
                    })
                  }
                >
                  {timezones.map((tz) => (
                    <MenuItem key={tz.value} value={tz.value}>
                      {tz.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>اللغة</InputLabel>
                <Select
                  value={settings.general.language}
                  label="اللغة"
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      general: { ...settings.general, language: e.target.value },
                    })
                  }
                >
                  {languages.map((lang) => (
                    <MenuItem key={lang.value} value={lang.value}>
                      {lang.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>تنسيق التاريخ</InputLabel>
                <Select
                  value={settings.general.dateFormat}
                  label="تنسيق التاريخ"
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      general: { ...settings.general, dateFormat: e.target.value },
                    })
                  }
                >
                  {dateFormats.map((format) => (
                    <MenuItem key={format.value} value={format.value}>
                      {format.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>تنسيق الوقت</InputLabel>
                <Select
                  value={settings.general.timeFormat}
                  label="تنسيق الوقت"
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      general: { ...settings.general, timeFormat: e.target.value },
                    })
                  }
                >
                  {timeFormats.map((format) => (
                    <MenuItem key={format.value} value={format.value}>
                      {format.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>تكرار النسخ الاحتياطي</InputLabel>
                <Select
                  value={settings.general.backupFrequency}
                  label="تكرار النسخ الاحتياطي"
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      general: { ...settings.general, backupFrequency: e.target.value },
                    })
                  }
                >
                  {backupFrequencies.map((freq) => (
                    <MenuItem key={freq.value} value={freq.value}>
                      {freq.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="انتهاء الجلسة (دقيقة)"
                value={settings.general.sessionTimeout}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    general: { ...settings.general, sessionTimeout: parseInt(e.target.value) || 30 },
                  })
                }
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.general.autoBackup}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        general: { ...settings.general, autoBackup: e.target.checked },
                      })
                    }
                  />
                }
                label="النسخ الاحتياطي التلقائي"
              />
            </Grid>
          </Grid>
        </TabPanel>

        {/* Security Settings */}
        <TabPanel value={activeTab} index={1}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.security.requireLogin}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        security: { ...settings.security, requireLogin: e.target.checked },
                      })
                    }
                  />
                }
                label="يتطلب تسجيل الدخول"
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.security.twoFactorAuth}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        security: { ...settings.security, twoFactorAuth: e.target.checked },
                      })
                    }
                  />
                }
                label="المصادقة الثنائية"
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="انتهاء صلاحية كلمة المرور (يوم)"
                value={settings.security.passwordExpiry}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    security: { ...settings.security, passwordExpiry: parseInt(e.target.value) || 90 },
                  })
                }
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="الحد الأقصى لمحاولات تسجيل الدخول"
                value={settings.security.maxLoginAttempts}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    security: { ...settings.security, maxLoginAttempts: parseInt(e.target.value) || 5 },
                  })
                }
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <TextField
                fullWidth
                type="number"
                label="مدة القفل (دقيقة)"
                value={settings.security.lockoutDuration}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    security: { ...settings.security, lockoutDuration: parseInt(e.target.value) || 15 },
                  })
                }
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.security.sslRequired}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        security: { ...settings.security, sslRequired: e.target.checked },
                      })
                    }
                  />
                }
                label="يتطلب SSL"
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.security.auditLog}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        security: { ...settings.security, auditLog: e.target.checked },
                      })
                    }
                  />
                }
                label="سجل التدقيق"
              />
            </Grid>
          </Grid>
        </TabPanel>

        {/* Notifications Settings */}
        <TabPanel value={activeTab} index={2}>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.notifications.emailNotifications}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        notifications: { ...settings.notifications, emailNotifications: e.target.checked },
                      })
                    }
                  />
                }
                label="إشعارات البريد الإلكتروني"
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.notifications.smsNotifications}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        notifications: { ...settings.notifications, smsNotifications: e.target.checked },
                      })
                    }
                  />
                }
                label="إشعارات SMS"
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.notifications.pushNotifications}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        notifications: { ...settings.notifications, pushNotifications: e.target.checked },
                      })
                    }
                  />
                }
                label="الإشعارات الفورية"
              />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 2 }}>
                أنواع الإشعارات
              </Typography>
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.notifications.orderAlerts}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        notifications: { ...settings.notifications, orderAlerts: e.target.checked },
                      })
                    }
                  />
                }
                label="تنبيهات الطلبات"
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.notifications.stockAlerts}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        notifications: { ...settings.notifications, stockAlerts: e.target.checked },
                      })
                    }
                  />
                }
                label="تنبيهات المخزون"
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.notifications.paymentAlerts}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        notifications: { ...settings.notifications, paymentAlerts: e.target.checked },
                      })
                    }
                  />
                }
                label="تنبيهات الدفع"
              />
            </Grid>

            <Grid size={{ xs: 12, md: 6 }}>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.notifications.systemAlerts}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        notifications: { ...settings.notifications, systemAlerts: e.target.checked },
                      })
                    }
                  />
                }
                label="تنبيهات النظام"
              />
            </Grid>
          </Grid>
        </TabPanel>
      </Paper>

      {/* Action Buttons */}
      <Paper sx={{ p: 3 }}>
        <Stack direction="row" spacing={2} justifyContent="flex-end">
          <Button variant="outlined" startIcon={<RefreshIcon />} onClick={handleReset}>
            إعادة تعيين
          </Button>
          <Button
            variant="contained"
            startIcon={<SaveIcon />}
            onClick={handleSave}
            disabled={loading}
          >
            {loading ? 'جاري الحفظ...' : 'حفظ الإعدادات'}
          </Button>
        </Stack>
      </Paper>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </PageContainer>
  );
};

export default SubstoresSettings;
