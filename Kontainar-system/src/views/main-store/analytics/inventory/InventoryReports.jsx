import React, { useState, useEffect, useMemo } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Card,
  CardContent,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TablePagination,
  Stack,
  Avatar,
  LinearProgress,
  Alert,
  Snackbar,
  Toolbar,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  Inventory as InventoryIcon,
  TrendingUp as TrendingUpIcon,
  Store as StoreIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import PageContainer from '../../../../components/container/PageContainer';
import Breadcrumb from '../../../../layouts/shared/breadcrumb/Breadcrumb';

const BCrumb = [
  {
    to: '/main-store',
    title: 'الرئيسية',
  },
  {
    to: '/main-store/analytics/inventory',
    title: 'تقارير مخزون المتاجر الفرعية',
  },
];

const InventoryReports = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [storeFilter, setStoreFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [products, setProducts] = useState([]);
  const [publishedProducts, setPublishedProducts] = useState([]);
  const [subStores, setSubStores] = useState([]);

  // تحميل المنتجات المنشورة
  useEffect(() => {
    const loadData = () => {
      try {
        // تحميل المنتجات
        const storedProducts = localStorage.getItem('products');
        if (storedProducts) {
          setProducts(JSON.parse(storedProducts));
        }

        // تحميل المنتجات المنشورة
        const storedPublished = localStorage.getItem('publishedProducts');
        if (storedPublished) {
          setPublishedProducts(JSON.parse(storedPublished));
        }
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };

    loadData();
  }, []);

  // تحميل المتاجر الفرعية
  useEffect(() => {
    const loadSubStores = () => {
      try {
        const stored = localStorage.getItem('subStoresData');
        if (stored) {
          const parsed = JSON.parse(stored);
          setSubStores(parsed.filter((s) => s.status === 'active'));
        } else {
          setSubStores([
            { id: 1, name: 'متجر الإلكترونيات', code: 'electronics' },
            { id: 2, name: 'متجر الموبايل', code: 'mobile' },
            { id: 3, name: 'المتجر المميز', code: 'premium' },
          ]);
        }
      } catch (error) {
        console.error('Error loading sub stores:', error);
        setSubStores([]);
      }
    };

    loadSubStores();
  }, []);

  // حساب تقارير المخزون حسب المتاجر الفرعية
  const inventoryReports = useMemo(() => {
    const reports = [];

    subStores.forEach((store) => {
      // الحصول على المنتجات المنشورة لهذا المتجر
      const storePublishedProducts = publishedProducts.filter((p) => p.storeId === store.id);

      let totalProducts = 0;
      let totalStock = 0;
      let lowStockProducts = 0;
      let outOfStockProducts = 0;
      let totalValue = 0;

      storePublishedProducts.forEach((published) => {
        const product = products.find((p) => p.id === published.productId);
        if (product) {
          totalProducts += 1;
          const stock = parseFloat(product.mainStoreStock || product.stock || 0);
          totalStock += stock;
          totalValue += stock * (published.mainStorePrice || 0);

          if (stock === 0) {
            outOfStockProducts += 1;
          } else if (stock < parseFloat(product.minStock || 0)) {
            lowStockProducts += 1;
          }
        }
      });

      reports.push({
        storeId: store.id,
        storeName: store.name,
        totalProducts,
        totalStock,
        lowStockProducts,
        outOfStockProducts,
        totalValue,
        avgStock: totalProducts > 0 ? totalStock / totalProducts : 0,
      });
    });

    // فلترة حسب المتجر المحدد
    if (storeFilter !== 'all') {
      return reports.filter((r) => r.storeId === parseInt(storeFilter));
    }

    return reports;
  }, [products, publishedProducts, subStores, storeFilter]);

  // إحصائيات عامة
  const overallStats = useMemo(() => {
    const totalProducts = inventoryReports.reduce((sum, r) => sum + r.totalProducts, 0);
    const totalStock = inventoryReports.reduce((sum, r) => sum + r.totalStock, 0);
    const totalValue = inventoryReports.reduce((sum, r) => sum + r.totalValue, 0);
    const lowStockCount = inventoryReports.reduce((sum, r) => sum + r.lowStockProducts, 0);
    const outOfStockCount = inventoryReports.reduce((sum, r) => sum + r.outOfStockProducts, 0);

    return {
      totalProducts,
      totalStock,
      totalValue,
      lowStockCount,
      outOfStockCount,
    };
  }, [inventoryReports]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsRefreshing(false);
    setLoading(false);
    setSnackbar({ open: true, message: 'تم تحديث البيانات بنجاح', severity: 'success' });
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(inventoryReports, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `inventory-reports-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setSnackbar({ open: true, message: 'تم تصدير التقرير بنجاح', severity: 'success' });
  };

  return (
    <PageContainer
      title="تقارير مخزون المتاجر الفرعية"
      description="تقارير شاملة لمخزون المتاجر الفرعية"
    >
      <Breadcrumb title="تقارير مخزون المتاجر الفرعية" items={BCrumb} />

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 3,
              textAlign: 'center',
              background: `linear-gradient(135deg, ${alpha(
                theme.palette.primary.main,
                0.08,
              )} 0%, ${alpha(theme.palette.primary.main, 0.04)} 100%)`,
              border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
            }}
          >
            <CardContent>
              <Avatar
                sx={{
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  color: theme.palette.primary.main,
                  width: 60,
                  height: 60,
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <InventoryIcon />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                {overallStats.totalProducts}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                إجمالي المنتجات
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 3,
              textAlign: 'center',
              background: `linear-gradient(135deg, ${alpha(
                theme.palette.info.main,
                0.08,
              )} 0%, ${alpha(theme.palette.info.main, 0.04)} 100%)`,
              border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
            }}
          >
            <CardContent>
              <Avatar
                sx={{
                  bgcolor: alpha(theme.palette.info.main, 0.1),
                  color: theme.palette.info.main,
                  width: 60,
                  height: 60,
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <StoreIcon />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                {overallStats.totalStock.toLocaleString('en-US')}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                إجمالي المخزون
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 3,
              textAlign: 'center',
              background: `linear-gradient(135deg, ${alpha(
                theme.palette.warning.main,
                0.08,
              )} 0%, ${alpha(theme.palette.warning.main, 0.04)} 100%)`,
              border: `1px solid ${alpha(theme.palette.warning.main, 0.2)}`,
            }}
          >
            <CardContent>
              <Avatar
                sx={{
                  bgcolor: alpha(theme.palette.warning.main, 0.1),
                  color: theme.palette.warning.main,
                  width: 60,
                  height: 60,
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <WarningIcon />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                {overallStats.lowStockCount}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                منتجات مخزون منخفض
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 3,
              textAlign: 'center',
              background: `linear-gradient(135deg, ${alpha(
                theme.palette.success.main,
                0.08,
              )} 0%, ${alpha(theme.palette.success.main, 0.04)} 100%)`,
              border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
            }}
          >
            <CardContent>
              <Avatar
                sx={{
                  bgcolor: alpha(theme.palette.success.main, 0.1),
                  color: theme.palette.success.main,
                  width: 60,
                  height: 60,
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <TrendingUpIcon />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                {overallStats.totalValue.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                القيمة الإجمالية (ر.س)
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 4 }}>
            <FormControl fullWidth size="small">
              <InputLabel>المتجر الفرعي</InputLabel>
              <Select
                value={storeFilter}
                label="المتجر الفرعي"
                onChange={(e) => setStoreFilter(e.target.value)}
              >
                <MenuItem value="all">الكل</MenuItem>
                {subStores.map((store) => (
                  <MenuItem key={store.id} value={store.id}>
                    {store.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 8 }}>
            <Stack direction="row" spacing={1} justifyContent="flex-end">
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={handleRefresh}
                disabled={isRefreshing}
              >
                تحديث
              </Button>
              <Button variant="contained" startIcon={<DownloadIcon />} onClick={handleExport}>
                تصدير
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* Reports Table */}
      <Paper>
        <Toolbar sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Typography variant="h6" sx={{ flex: 1 }}>
            تقارير المخزون حسب المتاجر الفرعية ({inventoryReports.length})
          </Typography>
        </Toolbar>

        {loading ? (
          <Box sx={{ p: 3 }}>
            <LinearProgress sx={{ mb: 2 }} />
            <Typography variant="body2" color="text.secondary">
              جاري التحميل...
            </Typography>
          </Box>
        ) : inventoryReports.length === 0 ? (
          <Box sx={{ p: 6, textAlign: 'center' }}>
            <InventoryIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              لا توجد بيانات
            </Typography>
            <Typography variant="body2" color="text.secondary">
              لا توجد منتجات منشورة في المتاجر الفرعية
            </Typography>
          </Box>
        ) : (
          <>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>المتجر الفرعي</TableCell>
                  <TableCell align="right">عدد المنتجات</TableCell>
                  <TableCell align="right">إجمالي المخزون</TableCell>
                  <TableCell align="right">متوسط المخزون</TableCell>
                  <TableCell align="right">مخزون منخفض</TableCell>
                  <TableCell align="right">نفد المخزون</TableCell>
                  <TableCell align="right">القيمة الإجمالية</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {inventoryReports
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((report) => (
                    <TableRow key={report.storeId} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar sx={{ bgcolor: 'primary.light' }}>
                            <StoreIcon />
                          </Avatar>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            {report.storeName}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {report.totalProducts}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {report.totalStock.toLocaleString('en-US')}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {report.avgStock.toLocaleString('en-US', {
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 0,
                          })}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        {report.lowStockProducts > 0 ? (
                          <Chip
                            label={report.lowStockProducts}
                            size="small"
                            color="warning"
                            icon={<WarningIcon />}
                          />
                        ) : (
                          <Chip label="0" size="small" color="success" icon={<CheckCircleIcon />} />
                        )}
                      </TableCell>
                      <TableCell align="right">
                        {report.outOfStockProducts > 0 ? (
                          <Chip
                            label={report.outOfStockProducts}
                            size="small"
                            color="error"
                            icon={<WarningIcon />}
                          />
                        ) : (
                          <Chip label="0" size="small" color="success" icon={<CheckCircleIcon />} />
                        )}
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body1" sx={{ fontWeight: 600, color: 'success.main' }}>
                          {report.totalValue.toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}{' '}
                          ر.س
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={inventoryReports.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </>
        )}
      </Paper>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </PageContainer>
  );
};

export default InventoryReports;
