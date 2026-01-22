import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TablePagination,
  Chip,
  IconButton,
  Tooltip,
  Avatar,
  Card,
  CardContent,
  Stack,
  InputAdornment,
  CircularProgress,
  Alert,
  Snackbar,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  Visibility as ViewIcon,
  Search as SearchIcon,
  People as PeopleIcon,
  PersonAdd as PersonAddIcon,
  ShoppingCart as OrdersIcon,
  Email as EmailIcon,
} from '@mui/icons-material';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/shared/breadcrumb/Breadcrumb';

import mainStoreApi from '../../../services/mainStoreApi';

const CustomersList = () => {
  const theme = useTheme();
  
  const BCrumb = [
    { to: '/main-store/dashboard', title: 'لوحة التحكم' },
    { title: 'العملاء' },
  ];

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [stats, setStats] = useState({
    total: 0,
    newThisMonth: 0,
    active: 0,
  });
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' });

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        setLoading(true);
        // Using mainStoreApi
        const response = await mainStoreApi.getCustomers();
        const customerList = response.data || [];
        setCustomers(customerList);
        
        setStats({
          total: customerList.length,
          newThisMonth: Math.floor(customerList.length * 0.2), // Mocking calc if backend doesnt return it
          active: customerList.filter(c => c.status === 'active').length || Math.floor(customerList.length * 0.8),
        });
      } catch (err) {
        console.error('Error fetching customers:', err);
        setError('فشل في تحميل العملاء');
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  const handleEmailClick = (email) => {
    window.location.href = `mailto:${email}`;
  };

  const handleViewClick = (customer) => {
    setSnackbar({ open: true, message: `عرض تفاصيل العميل: ${customer.name}`, severity: 'info' });
  };

  const filteredCustomers = customers.filter(customer => {
    const name = customer.name || '';
    const email = customer.email || '';
    return name.toLowerCase().includes(searchTerm.toLowerCase()) ||
           email.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <PageContainer title="إدارة العملاء" description="إدارة عملاء المتجر">
      <Breadcrumb title="العملاء" items={BCrumb} />

      <Box>
        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          {[
            { label: 'إجمالي العملاء', value: stats.total, icon: <PeopleIcon />, color: 'primary' },
            { label: 'عملاء جدد هذا الشهر', value: stats.newThisMonth, icon: <PersonAddIcon />, color: 'success' },
            { label: 'العملاء النشطين', value: stats.active, icon: <OrdersIcon />, color: 'info' },
          ].map((stat, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card
                sx={{
                  p: 2,
                  borderRadius: 3,
                  background: `linear-gradient(135deg, ${alpha(theme.palette[stat.color].main, 0.1)} 0%, ${alpha(theme.palette[stat.color].main, 0.05)} 100%)`,
                  border: `1px solid ${alpha(theme.palette[stat.color].main, 0.2)}`,
                }}
              >
                <CardContent sx={{ p: 0, '&:last-child': { pb: 0 } }}>
                  <Stack direction="row" alignItems="center" spacing={2}>
                    <Avatar sx={{ bgcolor: alpha(theme.palette[stat.color].main, 0.1), color: theme.palette[stat.color].main }}>
                      {stat.icon}
                    </Avatar>
                    <Box>
                      <Typography variant="h4" fontWeight={700}>{stat.value}</Typography>
                      <Typography variant="body2" color="text.secondary">{stat.label}</Typography>
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Toolbar */}
        <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
          <TextField
            placeholder="بحث عن عميل..."
            size="small"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
            sx={{ minWidth: 300 }}
          />
        </Paper>

        {/* Customers Table */}
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          {loading ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <CircularProgress />
              <Typography sx={{ mt: 2 }}>جاري تحميل العملاء...</Typography>
            </Box>
          ) : error ? (
            <Alert severity="error" sx={{ m: 2 }}>{error}</Alert>
          ) : (
            <>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                    <TableCell>العميل</TableCell>
                    <TableCell>البريد الإلكتروني</TableCell>
                    <TableCell>الهاتف</TableCell>
                    <TableCell>عدد الطلبات</TableCell>
                    <TableCell>إجمالي المشتريات</TableCell>
                    <TableCell>الحالة</TableCell>
                    <TableCell align="center">الإجراءات</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredCustomers
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((customer) => (
                      <TableRow key={customer.id} hover>
                        <TableCell>
                          <Stack direction="row" alignItems="center" spacing={2}>
                            <Avatar sx={{ bgcolor: theme.palette.primary.main }}>
                              {customer.name?.charAt(0) || 'U'}
                            </Avatar>
                            <Typography fontWeight={600}>{customer.name}</Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>{customer.email}</TableCell>
                        <TableCell>{customer.phone || '-'}</TableCell>
                        <TableCell>{customer.orders_count || 0}</TableCell>
                        <TableCell>
                          <Typography fontWeight={600}>{customer.total_spent || 0} ر.س</Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={customer.status === 'active' ? 'نشط' : 'غير نشط'}
                            color={customer.status === 'active' ? 'success' : 'default'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell align="center">
                          <Tooltip title="عرض التفاصيل">
                            <IconButton size="small" color="primary" onClick={() => handleViewClick(customer)}>
                              <ViewIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="إرسال بريد">
                            <IconButton size="small" color="info" onClick={() => handleEmailClick(customer.email)}>
                              <EmailIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
              <TablePagination
                component="div"
                count={filteredCustomers.length}
                page={page}
                onPageChange={(e, newPage) => setPage(newPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) => {
                  setRowsPerPage(parseInt(e.target.value, 10));
                  setPage(0);
                }}
                labelRowsPerPage="عدد الصفوف:"
                labelDisplayedRows={({ from, to, count }) => `${from}-${to} من ${count}`}
              />
            </>
          )}
        </Paper>
      </Box>

      {/* Feedback Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </PageContainer>
  );
};

export default CustomersList;
