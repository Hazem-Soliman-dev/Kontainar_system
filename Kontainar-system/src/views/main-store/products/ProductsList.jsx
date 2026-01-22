import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Drawer,
  List,
  ListItem,
  ListItemText,
  Divider,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Search as SearchIcon,
  Inventory as InventoryIcon,
  TrendingUp as TrendingUpIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import PageContainer from '../../../components/container/PageContainer';
import Breadcrumb from '../../../layouts/shared/breadcrumb/Breadcrumb';

import mainStoreApi from '../../../services/mainStoreApi';

const ProductsList = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  
  const BCrumb = [
    { to: '/main-store/dashboard', title: 'لوحة التحكم' },
    { title: 'المنتجات' },
  ];

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    lowStock: 0,
    outOfStock: 0,
  });

  // Action States
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  
  // View Drawer State
  const [viewDrawer, setViewDrawer] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const handleViewProduct = (product) => {
    setSelectedProduct(product);
    setViewDrawer(true);
  };

  // Fetch products from API
  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await mainStoreApi.getProducts({ per_page: 100 });
      
      const productList = response.data || [];
      setProducts(productList);
      
      // Calculate stats
      const active = productList.filter(p => p.status === 'active').length;
      const lowStock = productList.filter(p => p.stock > 0 && p.stock < 10).length;
      const outOfStock = productList.filter(p => p.stock === 0).length;
      
      setStats({
        total: productList.length,
        active,
        lowStock,
        outOfStock,
      });
    } catch (err) {
      setError('فشل في تحميل المنتجات');
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleDeleteClick = (product) => {
    setProductToDelete(product);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!productToDelete) return;

    try {
      setActionLoading(true);
      await mainStoreApi.deleteProduct(productToDelete.id);
      setSnackbar({ open: true, message: 'تم حذف المنتج بنجاح', severity: 'success' });
      fetchProducts();
    } catch (err) {
      console.error('Error deleting product:', err);
      setSnackbar({ open: true, message: 'فشل في حذف المنتج', severity: 'error' });
    } finally {
      setActionLoading(false);
      setDeleteDialogOpen(false);
      setProductToDelete(null);
    }
  };

  const filteredProducts = products.filter(product => {
    const name = product.name?.ar || product.name || '';
    const sku = product.sku || '';
    return name.toLowerCase().includes(searchTerm.toLowerCase()) ||
           sku.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const getStatusChip = (status) => {
    const statusConfig = {
      active: { label: 'نشط', color: 'success' },
      inactive: { label: 'غير نشط', color: 'default' },
      draft: { label: 'مسودة', color: 'warning' },
    };
    const config = statusConfig[status] || statusConfig.inactive;
    return <Chip label={config.label} color={config.color} size="small" />;
  };

  const getStockChip = (stock) => {
    if (stock === 0) return <Chip label="نفد" color="error" size="small" />;
    if (stock < 10) return <Chip label="منخفض" color="warning" size="small" />;
    return <Chip label="متوفر" color="success" size="small" />;
  };

  return (
    <PageContainer title="إدارة المنتجات" description="إدارة منتجات المتجر الرئيسي">
      <Breadcrumb title="المنتجات" items={BCrumb} />

      <Box>
        {/* Stats Cards */}
        <Grid container spacing={3} sx={{ mb: 3 }}>
          {[
            { label: 'إجمالي المنتجات', value: stats.total, icon: <InventoryIcon />, color: 'primary' },
            { label: 'المنتجات النشطة', value: stats.active, icon: <CheckCircleIcon />, color: 'success' },
            { label: 'مخزون منخفض', value: stats.lowStock, icon: <WarningIcon />, color: 'warning' },
            { label: 'نفد من المخزون', value: stats.outOfStock, icon: <TrendingUpIcon />, color: 'error' },
          ].map((stat, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card
                sx={{
                  p: 2,
                  borderRadius: 3,
                  background: `linear-gradient(135deg, ${alpha(theme.palette[stat.color].main, 0.1)} 0%, ${alpha(theme.palette[stat.color].main, 0.05)} 100%)`, // Fixed typo in palette access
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
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="space-between" alignItems="center">
            <TextField
              placeholder="بحث عن منتج..."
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
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => navigate('/main-store/products/add')}
              sx={{ borderRadius: 2 }}
            >
              إضافة منتج
            </Button>
          </Stack>
        </Paper>

        {/* Products Table */}
        <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
          {loading ? (
            <Box sx={{ p: 4, textAlign: 'center' }}>
              <CircularProgress />
              <Typography sx={{ mt: 2 }}>جاري تحميل المنتجات...</Typography>
            </Box>
          ) : error ? (
            <Alert severity="error" sx={{ m: 2 }}>{error}</Alert>
          ) : (
            <>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.05) }}>
                    <TableCell>المنتج</TableCell>
                    <TableCell>SKU</TableCell>
                    <TableCell>السعر</TableCell>
                    <TableCell>المخزون</TableCell>
                    <TableCell>الحالة</TableCell>
                    <TableCell align="center">الإجراءات</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredProducts
                    .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                    .map((product) => (
                      <TableRow key={product.id} hover>
                        <TableCell>
                          <Stack direction="row" alignItems="center" spacing={2}>
                            <Avatar
                              src={product.main_image}
                              variant="rounded"
                              sx={{ width: 48, height: 48 }}
                            >
                              {(product.name?.ar || product.name || 'P')[0]}
                            </Avatar>
                            <Box>
                              <Typography variant="body2" fontWeight={600}>
                                {product.name?.ar || product.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {product.main_category?.name?.ar || product.main_category?.name || '-'}
                              </Typography>
                            </Box>
                          </Stack>
                        </TableCell>
                        <TableCell>{product.sku}</TableCell>
                        <TableCell>
                          <Typography fontWeight={600}>
                            {product.branch_price || product.price} ر.س
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {getStockChip(product.stock)}
                          <Typography variant="caption" sx={{ ml: 1 }}>
                            {product.stock} وحدة
                          </Typography>
                        </TableCell>
                        <TableCell>{getStatusChip(product.status)}</TableCell>
                        <TableCell align="center">
                          <Tooltip title="عرض">
                            <IconButton size="small" color="primary" onClick={() => handleViewProduct(product)}>
                              <ViewIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="تعديل">
                            <IconButton size="small" color="info" onClick={() => navigate(`/main-store/products/edit/${product.id}`)}>
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="حذف">
                            <IconButton size="small" color="error" onClick={() => handleDeleteClick(product)}>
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
                count={filteredProducts.length}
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

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>تأكيد الحذف</DialogTitle>
        <DialogContent>
          <Typography>
            هل أنت متأكد من رغبتك في حذف هذا المنتج؟
            {productToDelete && (
              <Box component="span" fontWeight="bold" sx={{ display: 'block', mt: 1 }}>
                {productToDelete.name?.ar || productToDelete.name}
              </Box>
            )}
            <Typography variant="caption" color="error" sx={{ display: 'block', mt: 1 }}>
              لا يمكن التراجع عن هذا الإجراء.
            </Typography>
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} color="inherit">إلغاء</Button>
          <Button 
            variant="contained" 
            color="error" 
            onClick={handleDeleteConfirm}
            disabled={actionLoading}
            startIcon={actionLoading ? <CircularProgress size={20} /> : <DeleteIcon />}
          >
            حذف
          </Button>
        </DialogActions>
      </Dialog>

      {/* Product View Drawer */}
      <Drawer
        anchor="right"
        open={viewDrawer}
        onClose={() => setViewDrawer(false)}
        sx={{ '& .MuiDrawer-paper': { width: 400 } }}
      >
        <Box sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            تفاصيل المنتج
          </Typography>
          {selectedProduct && (
            <Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Avatar 
                  src={selectedProduct.main_image} 
                  variant="rounded"
                  sx={{ width: 80, height: 80, mr: 2 }}
                >
                  {(selectedProduct.name?.ar || selectedProduct.name || 'P')[0]}
                </Avatar>
                <Box>
                  <Typography variant="h6">{selectedProduct.name?.ar || selectedProduct.name}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    SKU: {selectedProduct.sku}
                  </Typography>
                </Box>
              </Box>
              <Divider sx={{ my: 2 }} />
              <List dense>
                <ListItem>
                  <ListItemText primary="رمز المنتج (SKU)" secondary={selectedProduct.sku || '-'} />
                </ListItem>
                <ListItem>
                  <ListItemText primary="الفئة" secondary={selectedProduct.main_category?.name?.ar || selectedProduct.main_category?.name || '-'} />
                </ListItem>
                <ListItem>
                  <ListItemText primary="السعر" secondary={`${selectedProduct.branch_price || selectedProduct.price || 0} ر.س`} />
                </ListItem>
                <ListItem>
                  <ListItemText primary="المخزون" secondary={`${selectedProduct.stock || 0} وحدة`} />
                </ListItem>
                <ListItem>
                  <ListItemText primary="الحالة" secondary={
                    <Chip 
                      label={selectedProduct.status === 'active' ? 'نشط' : 'غير نشط'} 
                      size="small" 
                      color={selectedProduct.status === 'active' ? 'success' : 'default'} 
                    />
                  } />
                </ListItem>
              </List>
              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" gutterBottom>الوصف</Typography>
              <Typography variant="body2" color="text.secondary">
                {selectedProduct.description?.ar || selectedProduct.description || 'لا يوجد وصف'}
              </Typography>
              <Divider sx={{ my: 2 }} />
              <Stack spacing={1}>
                <Button 
                  fullWidth 
                  variant="contained" 
                  color="primary"
                  startIcon={<EditIcon />}
                  onClick={() => {
                    setViewDrawer(false);
                    navigate(`/main-store/products/edit/${selectedProduct.id}`);
                  }}
                >
                  تعديل المنتج
                </Button>
                <Button 
                  fullWidth 
                  variant="outlined" 
                  color="error"
                  startIcon={<DeleteIcon />}
                  onClick={() => {
                    setViewDrawer(false);
                    handleDeleteClick(selectedProduct);
                  }}
                >
                  حذف المنتج
                </Button>
              </Stack>
            </Box>
          )}
        </Box>
      </Drawer>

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

export default ProductsList;
