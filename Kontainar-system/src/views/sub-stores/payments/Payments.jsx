import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Chip,
  Grid,
  Stack,
  Typography,
  Paper,
  Toolbar,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  TablePagination,
  IconButton,
  Tooltip,
  Button,
  MenuItem,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
  CircularProgress,
} from '@mui/material';
import { VisibilityOutlined as ViewIcon, Replay as RefundIcon, CheckCircleOutline as MarkPaidIcon, Refresh as RefreshIcon } from '@mui/icons-material';

import PageContainer from '../../../components/container/PageContainer.jsx';
import Breadcrumb from '../../../layouts/shared/breadcrumb/Breadcrumb.jsx';
import * as subStoreApi from '../../../services/subStoreApi.js';
import { paymentsData as mockPayments } from '../../../mocks/sub-stores/mockData.js';

export default function Payments() {
  const { storeId } = useParams();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [confirm, setConfirm] = useState({ open: false, type: null });
  const [snack, setSnack] = useState({ open: false, message: '', severity: 'success' });

  // Fetch payments from API
  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      const response = await subStoreApi.getPayments(storeId);
      const paymentsData = response.data || response || [];
      
      if (paymentsData.length > 0) {
        // Transform API data
        const formattedPayments = paymentsData.map(p => ({
          id: p.id || p.payment_id,
          date: p.created_at || p.date,
          orderId: p.order_id || p.orderId,
          customer: p.customer?.name || p.customer_name || p.customer || '',
          method: p.payment_method || p.method || 'Card',
          status: p.status || 'Pending',
          amount: `${parseFloat(p.amount || 0).toFixed(2)} ر.س`,
        }));
        setRows(formattedPayments);
      } else {
        // Fallback to mock data
        setRows(mockPayments.map(r => ({ ...r })));
      }
    } catch (error) {
      console.error('Error fetching payments:', error);
      // Fallback to mock data on error
      setRows(mockPayments.map(r => ({ ...r })));
    } finally {
      setLoading(false);
    }
  }, [storeId]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const handleRefresh = () => {
    fetchPayments();
  };

  const filtered = rows.filter((p) => {
    const matchesQuery = query
      ? [p.id, p.orderId, p.customer, p.method].some((v) => String(v).toLowerCase().includes(query.toLowerCase()))
      : true;
    const matchesStatus = status === 'all' ? true : p.status === status;
    return matchesQuery && matchesStatus;
  });
  const paged = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
  const handleChangePage = (_e, newPage) => setPage(newPage);
  const handleChangeRowsPerPage = (e) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };
  const handleConfirm = () => {
    if (!selected) {
      setConfirm({ open: false, type: null });
      return;
    }
    if (confirm.type === 'refund') {
      setRows((prev) => prev.map((r) => (r.id === selected.id ? { ...r, status: 'Failed' } : r)));
      setSnack({ open: true, message: 'تم تنفيذ الاسترجاع (Refund)', severity: 'success' });
    }
    if (confirm.type === 'markPaid') {
      setRows((prev) => prev.map((r) => (r.id === selected.id ? { ...r, status: 'Completed' } : r)));
      setSnack({ open: true, message: 'تم وضع العملية كمدفوعة', severity: 'success' });
    }
    setConfirm({ open: false, type: null });
  };

  return (
    <PageContainer title={`Sub-Store ${storeId} | Payments`} description="Sub-Store payments list">
      <Breadcrumb title="المدفوعات" items={[{ title: 'المتاجر الفرعية', to: '/sub-stores' }, { title: 'المدفوعات' }]} />
      <Grid>
        <Grid item xs={12}>
          <Stack spacing={2}>
            <Box component="form" onSubmit={(e) => { e.preventDefault(); }}>
              <Grid container spacing={2} alignItems="center" width="100%">
                <Grid size={{ xs: 12, md: 3.5 }}>
                  <TextField fullWidth label="بحث (ID / Order / Customer / Method)" value={query} onChange={(e) => setQuery(e.target.value)} size="small" />
                </Grid>
                <Grid size={{ xs: 12, md: 1.5 }}>
                  <TextField select fullWidth label="الحالة" value={status} onChange={(e) => setStatus(e.target.value)} size="small">
                    <MenuItem value="all">الكل</MenuItem>
                    <MenuItem value="Completed">مكتمل</MenuItem>
                    <MenuItem value="Pending">قيد الانتظار</MenuItem>
                    <MenuItem value="Failed">فشل</MenuItem>
                  </TextField>
                </Grid>
                <Grid size={{ xs: 12, md: 3 }} display="flex" justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
                  <Stack direction="row" spacing={1}>
                    <Button type="submit" variant="contained">تطبيق التصفية</Button>
                    <Button variant="outlined" onClick={() => { setQuery(''); setStatus('all'); }}>إعادة تعيين</Button>
                  </Stack>
                </Grid>
              </Grid>
            </Box>
            <Paper variant="outlined">
              <Toolbar>
                <Typography variant="h6">قائمة المدفوعات</Typography>
              </Toolbar>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>رقم الدفع</TableCell>
                    <TableCell>التاريخ</TableCell>
                    <TableCell>الطلب</TableCell>
                    <TableCell>العميل</TableCell>
                    <TableCell>الطريقة</TableCell>
                    <TableCell>الحالة</TableCell>
                    <TableCell>المبلغ</TableCell>
                    <TableCell align="right">العمليات</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paged.map((p) => (
                    <TableRow key={p.id} hover>
                      <TableCell>{p.id}</TableCell>
                      <TableCell>{p.date}</TableCell>
                      <TableCell>{p.orderId}</TableCell>
                      <TableCell>{p.customer}</TableCell>
                      <TableCell>{p.method}</TableCell>
                      <TableCell>
                        <Chip label={p.status} color={p.status === 'Completed' ? 'success' : p.status === 'Pending' ? 'warning' : 'error'} size="small" />
                      </TableCell>
                      <TableCell>
                        <Typography variant="subtitle2">{p.amount}</Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <Tooltip title="عرض التفاصيل" arrow>
                            <IconButton size="small" onClick={() => { setSelected(p); setViewOpen(true); }}>
                              <ViewIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="استرجاع (Refund)" arrow>
                            <span>
                              <IconButton size="small" disabled={p.status !== 'Completed'} onClick={() => { setSelected(p); setConfirm({ open: true, type: 'refund' }); }}>
                                <RefundIcon />
                              </IconButton>
                            </span>
                          </Tooltip>
                          <Tooltip title="وضع كمدفوع" arrow>
                            <span>
                              <IconButton size="small" disabled={p.status !== 'Pending'} onClick={() => { setSelected(p); setConfirm({ open: true, type: 'markPaid' }); }}>
                                <MarkPaidIcon />
                              </IconButton>
                            </span>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <TablePagination rowsPerPageOptions={[5, 10, 25]} component="div" count={filtered.length} rowsPerPage={rowsPerPage} page={page} onPageChange={handleChangePage} onRowsPerPageChange={handleChangeRowsPerPage} />
            </Paper>

            <Dialog open={viewOpen} onClose={() => setViewOpen(false)} maxWidth="sm" fullWidth>
              <DialogTitle>تفاصيل الدفع</DialogTitle>
              <DialogContent>
                {selected && (
                  <Stack spacing={1} sx={{ mt: 1 }}>
                    <Typography variant="body2">Payment ID: {selected.id}</Typography>
                    <Typography variant="body2">Order: {selected.orderId}</Typography>
                    <Typography variant="body2">Customer: {selected.customer}</Typography>
                    <Typography variant="body2">Method: {selected.method}</Typography>
                    <Typography variant="body2">Date: {selected.date}</Typography>
                    <Typography variant="body2">Amount: {selected.amount}</Typography>
                    <Chip label={selected.status} size="small" color={selected.status === 'Completed' ? 'success' : selected.status === 'Pending' ? 'warning' : 'error'} sx={{ mt: 1, width: 'fit-content' }} />
                  </Stack>
                )}
              </DialogContent>
              <DialogActions>
                <Button onClick={() => setViewOpen(false)}>إغلاق</Button>
              </DialogActions>
            </Dialog>

            <Dialog open={confirm.open} onClose={() => setConfirm({ open: false, type: null })}>
              <DialogTitle>{confirm.type === 'refund' ? 'تأكيد الاسترجاع' : confirm.type === 'markPaid' ? 'تأكيد وضع كمدفوع' : 'تأكيد'}</DialogTitle>
              <DialogContent>
                <Typography variant="body2">هل أنت متأكد من {confirm.type === 'refund' ? 'تنفيذ الاسترجاع لهذا الدفع؟' : 'وضع هذه العملية كمدفوعة؟'}</Typography>
              </DialogContent>
              <DialogActions>
                <Button onClick={() => setConfirm({ open: false, type: null })}>إلغاء</Button>
                <Button variant="contained" onClick={handleConfirm}>تأكيد</Button>
              </DialogActions>
            </Dialog>

            <Snackbar open={snack.open} autoHideDuration={2500} onClose={() => setSnack({ ...snack, open: false })} anchorOrigin={{ vertical: 'top', horizontal: 'center' }}>
              <Alert onClose={() => setSnack({ ...snack, open: false })} severity={snack.severity} variant="filled">{snack.message}</Alert>
            </Snackbar>
          </Stack>
        </Grid>
      </Grid>
    </PageContainer>
  );
}


