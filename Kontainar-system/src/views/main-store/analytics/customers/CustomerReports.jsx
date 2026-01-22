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
  People as PeopleIcon,
  TrendingUp as TrendingUpIcon,
  Store as StoreIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  AttachMoney as AttachMoneyIcon,
  ShoppingCart as ShoppingCartIcon,
} from '@mui/icons-material';
import PageContainer from '../../../../components/container/PageContainer';
import Breadcrumb from '../../../../layouts/shared/breadcrumb/Breadcrumb';

const BCrumb = [
  {
    to: '/main-store',
    title: 'الرئيسية',
  },
  {
    to: '/main-store/analytics/customers',
    title: 'تقارير عملاء المتاجر الفرعية',
  },
];

const CustomerReports = () => {
  const theme = useTheme();
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [dateFrom, setDateFrom] = useState(
    new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  );
  const [dateTo, setDateTo] = useState(new Date().toISOString().split('T')[0]);
  const [storeFilter, setStoreFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [orders, setOrders] = useState([]);
  const [subStores, setSubStores] = useState([]);

  // تحميل الطلبات من localStorage (طلبات المتاجر الفرعية فقط)
  useEffect(() => {
    const loadOrders = () => {
      try {
        const storedOrders = localStorage.getItem('subStoreOrders');
        if (storedOrders) {
          const parsedOrders = JSON.parse(storedOrders);
          setOrders(parsedOrders);
        } else {
          setOrders([]);
        }
      } catch (error) {
        console.error('Error loading orders:', error);
        setOrders([]);
      }
    };

    loadOrders();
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

  // حساب تقارير العملاء حسب المتاجر الفرعية
  const customerReports = useMemo(() => {
    let filteredOrders = orders.filter((order) => {
      const orderDate = new Date(order.orderDate || 0);
      const fromDate = new Date(dateFrom);
      const toDate = new Date(dateTo);
      toDate.setHours(23, 59, 59, 999);

      const inDateRange = orderDate >= fromDate && orderDate <= toDate;
      const matchesStore = storeFilter === 'all' || order.subStoreId === parseInt(storeFilter);

      return inDateRange && matchesStore && order.paymentStatus === 'paid';
    });

    // تجميع البيانات حسب العميل
    const customerMap = {};
    filteredOrders.forEach((order) => {
      const customerKey = order.customer?.email || order.customer?.name || 'unknown';

      if (!customerMap[customerKey]) {
        customerMap[customerKey] = {
          customerName: order.customer?.name || 'عميل غير معروف',
          customerEmail: order.customer?.email || '-',
          customerPhone: order.customer?.phone || '-',
          totalOrders: 0,
          totalSpent: 0,
          stores: new Set(),
          firstOrderDate: order.orderDate,
          lastOrderDate: order.orderDate,
        };
      }

      customerMap[customerKey].totalOrders += 1;
      customerMap[customerKey].totalSpent += order.totalAmount || 0;
      customerMap[customerKey].stores.add(order.subStoreName || 'متجر غير معروف');

      const orderDate = new Date(order.orderDate || 0);
      const firstDate = new Date(customerMap[customerKey].firstOrderDate || 0);
      const lastDate = new Date(customerMap[customerKey].lastOrderDate || 0);

      if (orderDate < firstDate) {
        customerMap[customerKey].firstOrderDate = order.orderDate;
      }
      if (orderDate > lastDate) {
        customerMap[customerKey].lastOrderDate = order.orderDate;
      }
    });

    // تحويل إلى مصفوفة وحساب متوسط قيمة الطلب
    const reports = Object.values(customerMap).map((customer) => ({
      ...customer,
      stores: Array.from(customer.stores),
      avgOrderValue: customer.totalOrders > 0 ? customer.totalSpent / customer.totalOrders : 0,
    }));

    // ترتيب حسب إجمالي الإنفاق
    return reports.sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders, dateFrom, dateTo, storeFilter]);

  // إحصائيات عامة
  const overallStats = useMemo(() => {
    const totalCustomers = customerReports.length;
    const totalOrders = customerReports.reduce((sum, c) => sum + c.totalOrders, 0);
    const totalRevenue = customerReports.reduce((sum, c) => sum + c.totalSpent, 0);
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    return {
      totalCustomers,
      totalOrders,
      totalRevenue,
      avgOrderValue,
    };
  }, [customerReports]);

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
    const dataStr = JSON.stringify(customerReports, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `customer-reports-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    setSnackbar({ open: true, message: 'تم تصدير التقرير بنجاح', severity: 'success' });
  };

  return (
    <PageContainer
      title="تقارير عملاء المتاجر الفرعية"
      description="تقارير شاملة لعملاء المتاجر الفرعية"
    >
      <Breadcrumb title="تقارير عملاء المتاجر الفرعية" items={BCrumb} />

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
                <PeopleIcon />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                {overallStats.totalCustomers}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                إجمالي العملاء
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
                <AttachMoneyIcon />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                {overallStats.totalRevenue.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                إجمالي الإيرادات (ر.س)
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
                <ShoppingCartIcon />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                {overallStats.totalOrders}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                إجمالي الطلبات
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
                theme.palette.secondary.main,
                0.08,
              )} 0%, ${alpha(theme.palette.secondary.main, 0.04)} 100%)`,
              border: `1px solid ${alpha(theme.palette.secondary.main, 0.2)}`,
            }}
          >
            <CardContent>
              <Avatar
                sx={{
                  bgcolor: alpha(theme.palette.secondary.main, 0.1),
                  color: theme.palette.secondary.main,
                  width: 60,
                  height: 60,
                  mx: 'auto',
                  mb: 2,
                }}
              >
                <TrendingUpIcon />
              </Avatar>
              <Typography variant="h4" sx={{ fontWeight: 600, mb: 1 }}>
                {overallStats.avgOrderValue.toLocaleString('en-US', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                متوسط قيمة الطلب (ر.س)
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper sx={{ p: 3, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              fullWidth
              type="date"
              label="من تاريخ"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              InputLabelProps={{ shrink: true }}
              size="small"
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              fullWidth
              type="date"
              label="إلى تاريخ"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              InputLabelProps={{ shrink: true }}
              size="small"
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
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
          <Grid size={{ xs: 12, md: 3 }}>
            <Stack direction="row" spacing={1}>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={handleRefresh}
                disabled={isRefreshing}
                fullWidth
              >
                تحديث
              </Button>
              <Button
                variant="contained"
                startIcon={<DownloadIcon />}
                onClick={handleExport}
                fullWidth
              >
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
            تقارير العملاء ({customerReports.length})
          </Typography>
        </Toolbar>

        {loading ? (
          <Box sx={{ p: 3 }}>
            <LinearProgress sx={{ mb: 2 }} />
            <Typography variant="body2" color="text.secondary">
              جاري التحميل...
            </Typography>
          </Box>
        ) : customerReports.length === 0 ? (
          <Box sx={{ p: 6, textAlign: 'center' }}>
            <PeopleIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              لا توجد بيانات
            </Typography>
            <Typography variant="body2" color="text.secondary">
              لا توجد طلبات مدفوعة في الفترة المحددة
            </Typography>
          </Box>
        ) : (
          <>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>العميل</TableCell>
                  <TableCell>البريد الإلكتروني</TableCell>
                  <TableCell align="right">عدد الطلبات</TableCell>
                  <TableCell align="right">إجمالي الإنفاق</TableCell>
                  <TableCell align="right">متوسط قيمة الطلب</TableCell>
                  <TableCell>المتاجر</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {customerReports
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((report, index) => (
                    <TableRow key={index} hover>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar sx={{ bgcolor: 'primary.light' }}>
                            {report.customerName.charAt(0)}
                          </Avatar>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            {report.customerName}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{report.customerEmail}</Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {report.totalOrders}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="h6" sx={{ fontWeight: 600, color: 'success.main' }}>
                          {report.totalSpent.toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}{' '}
                          ر.س
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>
                          {report.avgOrderValue.toLocaleString('en-US', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}{' '}
                          ر.س
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.5} flexWrap="wrap">
                          {report.stores.slice(0, 2).map((store, idx) => (
                            <Chip key={idx} label={store} size="small" variant="outlined" />
                          ))}
                          {report.stores.length > 2 && (
                            <Chip
                              label={`+${report.stores.length - 2}`}
                              size="small"
                              variant="outlined"
                            />
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={customerReports.length}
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

export default CustomerReports;
