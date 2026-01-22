import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Alert,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Group as GroupIcon,
  Person as PersonIcon,
} from '@mui/icons-material';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/shared/breadcrumb/Breadcrumb';

const CustomerGroupsList = () => {
  const theme = useTheme();
  
  const BCrumb = [
    { to: '/main-store/dashboard', title: 'لوحة التحكم' },
    { to: '/main-store/customers/list', title: 'العملاء' },
    { title: 'مجموعات العملاء' },
  ];

  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');

  // Dialog States
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState(null);
  const [groupToDelete, setGroupToDelete] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    discount_percentage: '',
  });

  useEffect(() => {
    // Mock data for customer groups
    setTimeout(() => {
      setGroups([
        { id: 1, name: 'عملاء VIP', description: 'العملاء المميزون', members_count: 150, discount_percentage: 15, status: 'active' },
        { id: 2, name: 'عملاء جدد', description: 'العملاء الجدد', members_count: 320, discount_percentage: 5, status: 'active' },
        { id: 3, name: 'تجار الجملة', description: 'عملاء الجملة', members_count: 45, discount_percentage: 20, status: 'active' },
        { id: 4, name: 'عملاء موسميون', description: 'العملاء الموسميون', members_count: 89, discount_percentage: 10, status: 'inactive' },
      ]);
      setLoading(false);
    }, 500);
  }, []);

  const handleOpenDialog = (group = null) => {
    if (group) {
      setEditingGroup(group);
      setFormData({
        name: group.name,
        description: group.description || '',
        discount_percentage: group.discount_percentage || '',
      });
    } else {
      setEditingGroup(null);
      setFormData({ name: '', description: '', discount_percentage: '' });
    }
    setDialogOpen(true);
  };

  const handleSave = async () => {
    try {
      setActionLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      if (editingGroup) {
        setGroups(groups.map(g => g.id === editingGroup.id ? { ...g, ...formData } : g));
        setSnackbar({ open: true, message: 'تم تحديث المجموعة بنجاح', severity: 'success' });
      } else {
        const newGroup = {
          id: Date.now(),
          ...formData,
          members_count: 0,
          status: 'active',
        };
        setGroups([...groups, newGroup]);
        setSnackbar({ open: true, message: 'تمت إضافة المجموعة بنجاح', severity: 'success' });
      }
    } catch (err) {
      setSnackbar({ open: true, message: 'حدث خطأ', severity: 'error' });
    } finally {
      setActionLoading(false);
      setDialogOpen(false);
    }
  };

  const handleDeleteClick = (group) => {
    setGroupToDelete(group);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    try {
      setActionLoading(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      setGroups(groups.filter(g => g.id !== groupToDelete.id));
      setSnackbar({ open: true, message: 'تم حذف المجموعة بنجاح', severity: 'success' });
    } catch (err) {
      setSnackbar({ open: true, message: 'حدث خطأ', severity: 'error' });
    } finally {
      setActionLoading(false);
      setDeleteDialogOpen(false);
      setGroupToDelete(null);
    }
  };

  const filteredGroups = groups.filter(group => 
    group.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <PageContainer title="مجموعات العملاء" description="إدارة مجموعات العملاء">
      <Breadcrumb title="مجموعات العملاء" items={BCrumb} />

      <Box>
        {/* Stats */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ p: 2, borderRadius: 3, background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)` }}>
              <CardContent sx={{ p: 0 }}>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main }}>
                    <GroupIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight={700}>{groups.length}</Typography>
                    <Typography variant="body2" color="text.secondary">إجمالي المجموعات</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={{ p: 2, borderRadius: 3, background: `linear-gradient(135deg, ${alpha(theme.palette.success.main, 0.1)} 0%, ${alpha(theme.palette.success.main, 0.05)} 100%)` }}>
              <CardContent sx={{ p: 0 }}>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Avatar sx={{ bgcolor: alpha(theme.palette.success.main, 0.1), color: theme.palette.success.main }}>
                    <PersonIcon />
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight={700}>{groups.reduce((sum, g) => sum + (g.members_count || 0), 0)}</Typography>
                    <Typography variant="body2" color="text.secondary">إجمالي الأعضاء</Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Toolbar */}
        <Paper sx={{ p: 2, mb: 3, borderRadius: 2 }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between" alignItems="center">
            <TextField
              placeholder="بحث عن مجموعة..."
              size="small"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon /></InputAdornment> }}
              sx={{ minWidth: 300 }}
            />
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => handleOpenDialog()} sx={{ borderRadius: 2 }}>
              إضافة مجموعة
            </Button>
          </Stack>
        </Paper>

        {/* Table */}
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          {loading ? (
            <Box sx={{ p: 4, textAlign: 'center' }}><CircularProgress /></Box>
          ) : (
            <>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                    <TableCell>اسم المجموعة</TableCell>
                    <TableCell>الوصف</TableCell>
                    <TableCell>عدد الأعضاء</TableCell>
                    <TableCell>نسبة الخصم</TableCell>
                    <TableCell>الحالة</TableCell>
                    <TableCell align="center">الإجراءات</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredGroups.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((group) => (
                    <TableRow key={group.id} hover>
                      <TableCell>
                        <Stack direction="row" alignItems="center" spacing={2}>
                          <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main }}>
                            <GroupIcon />
                          </Avatar>
                          <Typography variant="body2" fontWeight={600}>{group.name}</Typography>
                        </Stack>
                      </TableCell>
                      <TableCell>{group.description || '-'}</TableCell>
                      <TableCell>
                        <Chip label={`${group.members_count} عميل`} size="small" />
                      </TableCell>
                      <TableCell>
                        <Chip label={`${group.discount_percentage}%`} size="small" color="success" />
                      </TableCell>
                      <TableCell>
                        <Chip 
                          label={group.status === 'active' ? 'نشط' : 'غير نشط'} 
                          size="small" 
                          color={group.status === 'active' ? 'success' : 'default'} 
                        />
                      </TableCell>
                      <TableCell align="center">
                        <Tooltip title="تعديل">
                          <IconButton size="small" color="info" onClick={() => handleOpenDialog(group)}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="حذف">
                          <IconButton size="small" color="error" onClick={() => handleDeleteClick(group)}>
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <TablePagination
                component="div"
                count={filteredGroups.length}
                page={page}
                onPageChange={(e, newPage) => setPage(newPage)}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
                labelRowsPerPage="عدد الصفوف:"
              />
            </>
          )}
        </Paper>
      </Box>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{editingGroup ? 'تعديل المجموعة' : 'إضافة مجموعة جديدة'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ mt: 1 }}>
            <TextField
              fullWidth
              label="اسم المجموعة"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <TextField
              fullWidth
              multiline
              rows={3}
              label="الوصف"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
            <TextField
              fullWidth
              type="number"
              label="نسبة الخصم (%)"
              value={formData.discount_percentage}
              onChange={(e) => setFormData({ ...formData, discount_percentage: e.target.value })}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)} color="inherit">إلغاء</Button>
          <Button variant="contained" onClick={handleSave} disabled={actionLoading}>
            {actionLoading ? <CircularProgress size={20} /> : 'حفظ'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>تأكيد الحذف</DialogTitle>
        <DialogContent>
          <Typography>هل أنت متأكد من حذف هذه المجموعة؟</Typography>
          {groupToDelete && (
            <Typography fontWeight="bold" sx={{ mt: 1 }}>{groupToDelete.name}</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} color="inherit">إلغاء</Button>
          <Button variant="contained" color="error" onClick={handleDeleteConfirm} disabled={actionLoading}>حذف</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>{snackbar.message}</Alert>
      </Snackbar>
    </PageContainer>
  );
};

export default CustomerGroupsList;
