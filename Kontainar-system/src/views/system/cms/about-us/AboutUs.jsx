import { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  TextField,
  Button,
  Breadcrumbs,
  Link,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  IconButton,
  Tooltip,
  Snackbar,
  Alert,
  Switch,
  FormControlLabel,
  Stack,
  LinearProgress,
  CircularProgress,
} from '@mui/material';
import {
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  Save as SaveIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  Info as InfoIcon,
  Refresh as RefreshIcon,
  Visibility as VisibilityIcon,
} from '@mui/icons-material';
import { pagesAPI } from '../../../../api/system/cms';
import { useNavigate } from 'react-router-dom';

const AboutUs = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pageData, setPageData] = useState(null);
  const [locale, setLocale] = useState('ar');

  // Form data
  const [formData, setFormData] = useState({
    title: { ar: '', en: '' },
    content: { ar: '', en: '' },
    published: true,
    settings: {
      stats: [],
      vision: { ar: '', en: '' },
      mission: { ar: '', en: '' },
      values: { ar: '', en: '' },
    },
  });

  // Load page data
  useEffect(() => {
    loadPageData();
  }, []);

  const loadPageData = async () => {
    try {
      setLoading(true);
      const response = await pagesAPI.getByType('about');

      if (response?.page) {
        const page = response.page;
        setPageData(page);
        setFormData({
          title: page.title || { ar: '', en: '' },
          content: page.content || { ar: '', en: '' },
          published: page.published !== undefined ? page.published : true,
          settings: page.settings || {
            stats: [],
            vision: { ar: '', en: '' },
            mission: { ar: '', en: '' },
            values: { ar: '', en: '' },
          },
        });
      }
    } catch (error) {
      // Page doesn't exist yet, use empty form
      setPageData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadPageData();
    setIsRefreshing(false);
    setSnackbar({ open: true, message: 'تم تحديث البيانات بنجاح', severity: 'success' });
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      const dataToSave = {
        title: formData.title,
        content: formData.content,
        published: formData.published,
        settings: formData.settings,
        meta_title: formData.title,
        meta_description: formData.content,
      };

      if (pageData) {
        // Update existing page
        await pagesAPI.updateByType('about', dataToSave);
        setSnackbar({
          open: true,
          message: 'تم تحديث صفحة من نحن بنجاح',
          severity: 'success',
        });
      } else {
        // Create new page
        await pagesAPI.create({
          slug: 'about',
          type: 'about',
          ...dataToSave,
        });
        setSnackbar({
          open: true,
          message: 'تم إنشاء صفحة من نحن بنجاح',
          severity: 'success',
        });
      }

      // Reload data
      await loadPageData();
    } catch (error) {
      setSnackbar({
        open: true,
        message: error.message || 'حدث خطأ أثناء حفظ الصفحة',
        severity: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePreview = () => {
    window.open('/about', '_blank');
  };

  const handleFieldChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData((prev) => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const handleSettingsChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        [field]: value,
      },
    }));
  };

  const handleAddStat = () => {
    const newStat = {
      label: '',
      value: '',
      icon: 'storefront',
    };
    setFormData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        stats: [...(prev.settings.stats || []), newStat],
      },
    }));
  };

  const handleDeleteStat = (index) => {
    setFormData((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        stats: (prev.settings.stats || []).filter((_, i) => i !== index),
      },
    }));
  };

  const handleStatChange = (index, field, value) => {
    setFormData((prev) => {
      const stats = [...(prev.settings.stats || [])];
      stats[index] = { ...stats[index], [field]: value };
      return {
        ...prev,
        settings: {
          ...prev.settings,
          stats,
        },
      };
    });
  };

  if (loading) {
    return (
      <Box
        sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Box
          sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}
        >
          <Box>
            <Typography variant="h4" gutterBottom sx={{ color: 'primary.main', fontWeight: 700 }}>
              إدارة صفحة من نحن
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              إدارة وتخصيص صفحة من نحن لعرض معلومات الشركة وقيمها ورؤيتها
            </Typography>
            <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />}>
              <Link color="inherit" href="/system" sx={{ display: 'flex', alignItems: 'center' }}>
                <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
                لوحة التحكم
              </Link>
              <Link color="inherit" href="/system/cms">
                إدارة المحتوى
              </Link>
              <Typography color="text.primary">من نحن</Typography>
            </Breadcrumbs>
          </Box>
          <Stack direction="row" spacing={2}>
            <Button variant="outlined" startIcon={<VisibilityIcon />} onClick={handlePreview}>
              معاينة
            </Button>
            <Button
              variant="outlined"
              startIcon={isRefreshing ? null : <RefreshIcon />}
              onClick={handleRefresh}
              disabled={isRefreshing}
            >
              {isRefreshing ? 'جاري التحديث...' : 'تحديث'}
            </Button>
            <Button
              variant="contained"
              startIcon={<SaveIcon />}
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'جاري الحفظ...' : 'حفظ التغييرات'}
            </Button>
          </Stack>
        </Box>
      </Box>

      {saving && <LinearProgress sx={{ mb: 2 }} />}

      {/* Language Selector */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
        <FormControl size="small" sx={{ minWidth: 200 }}>
          <InputLabel>اللغة</InputLabel>
          <Select value={locale} label="اللغة" onChange={(e) => setLocale(e.target.value)}>
            <MenuItem value="ar">العربية</MenuItem>
            <MenuItem value="en">الإنجليزية</MenuItem>
          </Select>
        </FormControl>
      </Paper>

      {/* Content */}
      <Grid container spacing={3}>
        {/* Main Content */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                المحتوى الرئيسي
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <Grid container spacing={2}>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label={`عنوان الصفحة (${locale === 'ar' ? 'عربي' : 'إنجليزي'})`}
                    value={formData.title?.[locale] || ''}
                    onChange={(e) => handleFieldChange(`title.${locale}`, e.target.value)}
                    size="small"
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label={`محتوى الصفحة (${locale === 'ar' ? 'عربي' : 'إنجليزي'})`}
                    value={formData.content?.[locale] || ''}
                    onChange={(e) => handleFieldChange(`content.${locale}`, e.target.value)}
                    multiline
                    rows={8}
                    size="small"
                    placeholder="يمكنك استخدام HTML هنا..."
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.published}
                        onChange={(e) => handleFieldChange('published', e.target.checked)}
                      />
                    }
                    label="الصفحة منشورة (ستظهر في المتجر)"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Settings - Vision, Mission, Values */}
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                الرؤية والرسالة والقيم
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <Grid container spacing={2}>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label={`الرؤية (${locale === 'ar' ? 'عربي' : 'إنجليزي'})`}
                    value={formData.settings?.vision?.[locale] || ''}
                    onChange={(e) =>
                      handleSettingsChange('vision', {
                        ...formData.settings?.vision,
                        [locale]: e.target.value,
                      })
                    }
                    multiline
                    rows={2}
                    size="small"
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label={`الرسالة (${locale === 'ar' ? 'عربي' : 'إنجليزي'})`}
                    value={formData.settings?.mission?.[locale] || ''}
                    onChange={(e) =>
                      handleSettingsChange('mission', {
                        ...formData.settings?.mission,
                        [locale]: e.target.value,
                      })
                    }
                    multiline
                    rows={2}
                    size="small"
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label={`القيم (${locale === 'ar' ? 'عربي' : 'إنجليزي'})`}
                    value={formData.settings?.values?.[locale] || ''}
                    onChange={(e) =>
                      handleSettingsChange('values', {
                        ...formData.settings?.values,
                        [locale]: e.target.value,
                      })
                    }
                    multiline
                    rows={2}
                    size="small"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          {/* Stats */}
          <Card sx={{ mt: 3 }}>
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  mb: 2,
                }}
              >
                <Typography variant="h6">الإحصائيات</Typography>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<AddIcon />}
                  onClick={handleAddStat}
                >
                  إضافة إحصائية
                </Button>
              </Box>
              <Divider sx={{ mb: 2 }} />

              {(formData.settings?.stats || []).length > 0 ? (
                <Stack spacing={2}>
                  {(formData.settings.stats || []).map((stat, index) => (
                    <Paper key={index} sx={{ p: 2, border: '1px solid', borderColor: 'divider' }}>
                      <Grid container spacing={2} alignItems="center">
                        <Grid size={{ xs: 12, sm: 5 }}>
                          <TextField
                            fullWidth
                            label="التسمية"
                            value={stat.label || ''}
                            onChange={(e) => handleStatChange(index, 'label', e.target.value)}
                            size="small"
                          />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 5 }}>
                          <TextField
                            fullWidth
                            label="القيمة"
                            value={stat.value || ''}
                            onChange={(e) => handleStatChange(index, 'value', e.target.value)}
                            size="small"
                          />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 2 }}>
                          <Tooltip title="حذف">
                            <IconButton
                              color="error"
                              onClick={() => handleDeleteStat(index)}
                              size="small"
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
                        </Grid>
                      </Grid>
                    </Paper>
                  ))}
                </Stack>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <InfoIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="body2" color="text.secondary">
                    لا توجد إحصائيات. أضف إحصائية للبدء
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Sidebar - Info */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                معلومات الصفحة
              </Typography>
              <Divider sx={{ mb: 2 }} />

              <Stack spacing={2}>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    نوع الصفحة
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    about
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Slug
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    about
                  </Typography>
                </Box>
                {pageData && (
                  <>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        آخر تحديث
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        {new Date(pageData.updated_at).toLocaleDateString('ar-EG')}
                      </Typography>
                    </Box>
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        تاريخ الإنشاء
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        {new Date(pageData.created_at).toLocaleDateString('ar-EG')}
                      </Typography>
                    </Box>
                  </>
                )}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AboutUs;
