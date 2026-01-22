import { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Snackbar,
  FormControl,
  Tabs,
  Tab,
  Switch,
  Alert,
  CircularProgress,
} from '@mui/material';
import { Save as SaveIcon, Settings as SettingsIcon } from '@mui/icons-material';
import settingsAPI from '../../../../api/system/settings';

const SystemSettings = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Settings State
  const [settingsList, setSettingsList] = useState([]);

  // -- Fetch Data --
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await settingsAPI.getAll();
      // data might be grouped, let's flatten or use as is
      // API returns grouped by 'group'
      const flatList = [];
      if (data.data) {
        Object.keys(data.data).forEach((group) => {
          if (Array.isArray(data.data[group])) {
            data.data[group].forEach((setting) => {
              flatList.push(setting);
            });
          }
        });
      }
      setSettingsList(flatList);
    } catch (error) {
      setSnackbar({ open: true, message: 'فشل تحميل البيانات', severity: 'error' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // -- Handlers --

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleSettingChange = (key, value) => {
    setSettingsList((prev) => prev.map((s) => (s.key === key ? { ...s, value } : s)));
  };

  const saveSettings = async () => {
    setLoading(true);
    try {
      // Prepare data for API
      const payload = settingsList.map((s) => ({
        key: s.key,
        value: s.value,
        type: s.type,
        group: s.group,
      }));
      await settingsAPI.update(payload);
      setSnackbar({ open: true, message: 'تم حفظ الإعدادات بنجاح', severity: 'success' });
    } catch (error) {
      setSnackbar({ open: true, message: 'فشل حفظ الإعدادات', severity: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom color="primary.main">
          إعدادات النظام
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          إدارة إعدادات النظام وتكويناته الأساسية
        </Typography>

        <Paper square sx={{ width: '100%', mb: 2 }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            indicatorColor="primary"
            textColor="primary"
          >
            <Tab icon={<SettingsIcon />} label="الإعدادات العامة" iconPosition="start" />
          </Tabs>
        </Paper>
      </Box>

      {/* -- Tab 0: General Settings -- */}
      {activeTab === 0 && (
        <Grid container spacing={3}>
          {loading && settingsList.length === 0 ? (
            <Grid size={{ xs: 12 }} textAlign="center">
              <CircularProgress />
            </Grid>
          ) : (
            <>
              <Grid size={{ xs: 12 }}>
                <Paper sx={{ p: 3 }}>
                  <Box display="flex" justifyContent="space-between" mb={3}>
                    <Typography variant="h6">قائمة الإعدادات</Typography>
                    <Button
                      variant="contained"
                      startIcon={<SaveIcon />}
                      onClick={saveSettings}
                      disabled={loading}
                    >
                      حفظ التغييرات
                    </Button>
                  </Box>
                  <Grid container spacing={3}>
                    {settingsList.length > 0 ? (
                      settingsList.map((setting) => (
                        <Grid size={{ xs: 12, md: 6 }} key={setting.key}>
                          <FormControl fullWidth>
                            {setting.type === 'boolean' ? (
                              <Box
                                display="flex"
                                justifyContent="space-between"
                                alignItems="center"
                                border={1}
                                borderColor="divider"
                                p={1}
                                borderRadius={1}
                              >
                                <Typography>{setting.key}</Typography>
                                <Switch
                                  checked={
                                    setting.value == '1' ||
                                    setting.value === 'true' ||
                                    setting.value === true
                                  }
                                  onChange={(e) =>
                                    handleSettingChange(setting.key, e.target.checked)
                                  }
                                />
                              </Box>
                            ) : (
                              <TextField
                                label={setting.key}
                                value={setting.value || ''}
                                onChange={(e) => handleSettingChange(setting.key, e.target.value)}
                                helperText={setting.group}
                                fullWidth
                              />
                            )}
                          </FormControl>
                        </Grid>
                      ))
                    ) : (
                      <Grid size={{ xs: 12 }}>
                        <Alert severity="info">
                          لا توجد إعدادات لعرضها حالياً. سيتم إنشاؤها تلقائياً عند الاستخدام أو
                          يمكنك إضافتها يدوياً في قاعدة البيانات.
                        </Alert>
                      </Grid>
                    )}
                  </Grid>
                </Paper>
              </Grid>
            </>
          )}
        </Grid>
      )}

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          severity={snackbar.severity}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default SystemSettings;
