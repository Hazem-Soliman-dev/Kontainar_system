import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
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
  Stack,
  Snackbar,
  Alert,
  Switch,
  FormControlLabel,
  LinearProgress,
  CircularProgress,
} from '@mui/material';
import {
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  Save as SaveIcon,
  Refresh as RefreshIcon,
  Visibility as VisibilityIcon,
} from '@mui/icons-material';
import { pagesAPI } from '../../api/system/cms';

/**
 * مكون مشترك لإدارة صفحات CMS
 * يمكن استخدامه في جميع صفحات CMS
 */
const PageEditor = ({
  pageType,
  pageSlug,
  pageTitle,
  breadcrumbs = [],
  previewPath,
  children,
  customFields = null,
}) => {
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
    settings: {},
  });

  // Load page data
  useEffect(() => {
    loadPageData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageType]);

  const loadPageData = async () => {
    try {
      setLoading(true);
      const response = await pagesAPI.getByType(pageType);

      if (response?.page) {
        const page = response.page;
        setPageData(page);
        setFormData({
          title: page.title || { ar: '', en: '' },
          content: page.content || { ar: '', en: '' },
          published: page.published !== undefined ? page.published : true,
          settings: page.settings || {},
        });
      }
    } catch {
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
        await pagesAPI.updateByType(pageType, dataToSave);
        setSnackbar({
          open: true,
          message: `تم تحديث ${pageTitle} بنجاح`,
          severity: 'success',
        });
      } else {
        // Create new page
        await pagesAPI.create({
          slug: pageSlug || pageType,
          type: pageType,
          ...dataToSave,
        });
        setSnackbar({
          open: true,
          message: `تم إنشاء ${pageTitle} بنجاح`,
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
    if (previewPath) {
      window.open(previewPath, '_blank');
    }
  };

  const handleFieldChange = (field, value) => {
    if (field.includes('.')) {
      const parts = field.split('.');
      setFormData((prev) => {
        const newData = { ...prev };
        let current = newData;
        for (let i = 0; i < parts.length - 1; i++) {
          if (!current[parts[i]]) current[parts[i]] = {};
          current = current[parts[i]];
        }
        current[parts[parts.length - 1]] = value;
        return newData;
      });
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
              إدارة {pageTitle}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              إدارة وتخصيص محتوى {pageTitle}
            </Typography>
            <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />}>
              <Link color="inherit" href="/system" sx={{ display: 'flex', alignItems: 'center' }}>
                <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
                لوحة التحكم
              </Link>
              <Link color="inherit" href="/system/cms">
                إدارة المحتوى
              </Link>
              {breadcrumbs.map((crumb, index) => (
                <Link key={index} color="inherit" href={crumb.href}>
                  {crumb.label}
                </Link>
              ))}
              <Typography color="text.primary">{pageTitle}</Typography>
            </Breadcrumbs>
          </Box>
          <Stack direction="row" spacing={2}>
            {previewPath && (
              <Button variant="outlined" startIcon={<VisibilityIcon />} onClick={handlePreview}>
                معاينة
              </Button>
            )}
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

          {/* Custom Fields */}
          {customFields && customFields(formData, handleFieldChange, handleSettingsChange, locale)}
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
                    {pageType}
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Slug
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {pageSlug || pageType}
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

      {/* Children (for additional custom content) */}
      {children && children(formData, handleFieldChange, handleSettingsChange, locale)}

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

PageEditor.propTypes = {
  pageType: PropTypes.string.isRequired,
  pageSlug: PropTypes.string,
  pageTitle: PropTypes.string.isRequired,
  breadcrumbs: PropTypes.array,
  previewPath: PropTypes.string,
  children: PropTypes.func,
  customFields: PropTypes.func,
};

export default PageEditor;
