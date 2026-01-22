import React, { useState, useEffect, useMemo } from 'react';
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
  Toolbar,
  Chip,
  IconButton,
  Tooltip,
  Alert,
  Skeleton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Divider,
  Stack,
  Checkbox,
  TableSortLabel,
  LinearProgress,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText as MuiListItemText,
  ListItemSecondaryAction,
  Switch,
  FormControlLabel,
  Tabs,
  Tab,
  Badge,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import {
  Search as SearchIcon,
  Publish as PublishIcon,
  Store as StoreIcon,
  Sync as SyncIcon,
  CheckCircle as CheckCircleIcon,
  VisibilityOutlined as ViewIcon,
  Inventory as InventoryIcon,
  Refresh as RefreshIcon,
  FilterList as FilterListIcon,
  ExpandMore as ExpandMoreIcon,
  TrendingUp as TrendingUpIcon,
  ShoppingCart as ShoppingCartIcon,
  AttachMoney as AttachMoneyIcon,
  BarChart as BarChartIcon,
  Info as InfoIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Download as DownloadIcon,
  Upload as UploadIcon,
} from '@mui/icons-material';
import PageContainer from '../../../../../components/container/PageContainer';
import Breadcrumb from '../../../../../layouts/shared/breadcrumb/Breadcrumb';

const BCrumb = [
  {
    to: '/main-store',
    title: 'الرئيسية',
  },
  {
    to: '/main-store/catalog/products/publishing',
    title: 'نشر المنتجات للمتاجر الفرعية',
  },
];

const ProductPublishing = () => {
  const theme = useTheme();
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [selectedStores, setSelectedStores] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openPublishDialog, setOpenPublishDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [sortBy, setSortBy] = useState('updatedAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [products, setProducts] = useState([]);
  const [subStores, setSubStores] = useState([]);
  const [publishedProducts, setPublishedProducts] = useState([]);
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'grid'
  const [publishTab, setPublishTab] = useState(0);
  const [storePrices, setStorePrices] = useState({}); // Store-specific prices

  // تحميل المنتجات من localStorage (من System)
  useEffect(() => {
    const loadProducts = () => {
      try {
        const storedProducts = localStorage.getItem('products');
        if (storedProducts) {
          const parsedProducts = JSON.parse(storedProducts);
          setProducts(parsedProducts);
        } else {
          setProducts([]);
        }
      } catch (error) {
        console.error('Error loading products:', error);
        setProducts([]);
      }
    };

    loadProducts();

    // الاستماع لتحديثات المنتجات
    const handleProductsUpdate = () => {
      loadProducts();
    };

    window.addEventListener('productsUpdated', handleProductsUpdate);
    return () => {
      window.removeEventListener('productsUpdated', handleProductsUpdate);
    };
  }, []);

  // تحميل المتاجر الفرعية
  useEffect(() => {
    const loadSubStores = () => {
      try {
        const storedSubStores = localStorage.getItem('subStoresData');
        if (storedSubStores) {
          const parsed = JSON.parse(storedSubStores);
          setSubStores(parsed.filter((store) => store.status === 'active'));
        } else {
          setSubStores([]);
        }
      } catch (error) {
        console.error('Error loading sub stores:', error);
        setSubStores([]);
      }
    };

    loadSubStores();

    // الاستماع لتحديثات المتاجر
    const handleStoresUpdate = () => {
      loadSubStores();
    };

    window.addEventListener('storeTypesUpdated', handleStoresUpdate);
    return () => {
      window.removeEventListener('storeTypesUpdated', handleStoresUpdate);
    };
  }, []);

  // تحميل المنتجات المنشورة
  useEffect(() => {
    const loadPublishedProducts = () => {
      try {
        const stored = localStorage.getItem('publishedProducts');
        if (stored) {
          setPublishedProducts(JSON.parse(stored));
        } else {
          setPublishedProducts([]);
        }
      } catch (error) {
        console.error('Error loading published products:', error);
        setPublishedProducts([]);
      }
    };

    loadPublishedProducts();
  }, []);

  // فلترة وترتيب المنتجات
  const filteredAndSortedProducts = useMemo(() => {
    let filtered = products.filter((product) => {
      const matchesSearch =
        (product.name?.ar || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.name?.en || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (product.sku || '').toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'published' &&
          publishedProducts.some((p) => p.productId === product.id)) ||
        (statusFilter === 'notPublished' &&
          !publishedProducts.some((p) => p.productId === product.id));

      return matchesSearch && matchesStatus;
    });

    // ترتيب المنتجات
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      if (sortBy === 'updatedAt' || sortBy === 'createdAt') {
        aValue = new Date(aValue || 0).getTime();
        bValue = new Date(bValue || 0).getTime();
      } else if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return filtered;
  }, [products, searchTerm, statusFilter, sortBy, sortOrder, publishedProducts]);

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSelectAll = (event) => {
    if (event.target.checked) {
      setSelectedProducts(filteredAndSortedProducts.map((p) => p.id));
    } else {
      setSelectedProducts([]);
    }
  };

  const handleSelectProduct = (productId) => {
    setSelectedProducts((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId],
    );
  };

  const handleSort = (property) => {
    const isAsc = sortBy === property && sortOrder === 'asc';
    setSortOrder(isAsc ? 'desc' : 'asc');
    setSortBy(property);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsRefreshing(false);
    setLoading(false);
    setSnackbar({ open: true, message: 'تم تحديث البيانات بنجاح', severity: 'success' });
  };

  const handlePublish = () => {
    if (selectedProducts.length === 0) {
      setSnackbar({
        open: true,
        message: 'يرجى اختيار منتج واحد على الأقل',
        severity: 'warning',
      });
      return;
    }

    if (selectedStores.length === 0) {
      setSnackbar({
        open: true,
        message: 'يرجى اختيار متجر فرعي واحد على الأقل',
        severity: 'warning',
      });
      return;
    }

    setLoading(true);

    try {
      // الحصول على المنتجات المحددة
      const productsToPublish = products.filter((p) => selectedProducts.includes(p.id));

      // إنشاء سجلات النشر
      const newPublishedProducts = [];
      productsToPublish.forEach((product) => {
        selectedStores.forEach((storeId) => {
          // التحقق من عدم وجود نشر سابق
          const exists = publishedProducts.some(
            (p) => p.productId === product.id && p.storeId === storeId,
          );

          if (!exists) {
            const basePrice = product.storeCostPrice || product.wholesalePrice || 0;
            const customPrice = storePrices[`${product.id}-${storeId}`] || basePrice;

            newPublishedProducts.push({
              id: Date.now() + Math.random(),
              productId: product.id,
              storeId: storeId,
              productName: product.name?.ar || product.name?.en || 'بدون اسم',
              storeName: subStores.find((s) => s.id === storeId)?.name || 'متجر غير معروف',
              mainStorePrice: customPrice,
              publishedAt: new Date().toISOString(),
              status: 'published',
            });
          }
        });
      });

      // حفظ المنتجات المنشورة
      const updatedPublished = [...publishedProducts, ...newPublishedProducts];
      localStorage.setItem('publishedProducts', JSON.stringify(updatedPublished));
      setPublishedProducts(updatedPublished);

      // تحديث المنتجات لإضافة علامة النشر
      const updatedProducts = products.map((product) => {
        if (selectedProducts.includes(product.id)) {
          return {
            ...product,
            publishedToSubStores: true,
            publishedStores: [
              ...(product.publishedStores || []),
              ...selectedStores.map((storeId) => {
                const basePrice = product.storeCostPrice || product.wholesalePrice || 0;
                const customPrice = storePrices[`${product.id}-${storeId}`] || basePrice;
                return {
                  storeId,
                  publishedAt: new Date().toISOString(),
                  price: customPrice,
                };
              }),
            ],
          };
        }
        return product;
      });

      localStorage.setItem('products', JSON.stringify(updatedProducts));
      setProducts(updatedProducts);
      window.dispatchEvent(new Event('productsUpdated'));

      setLoading(false);
      setOpenPublishDialog(false);
      setSelectedProducts([]);
      setSelectedStores([]);
      setStorePrices({});
      setSnackbar({
        open: true,
        message: `تم نشر ${newPublishedProducts.length} منتج بنجاح`,
        severity: 'success',
      });
    } catch (error) {
      console.error('Error publishing products:', error);
      setLoading(false);
      setSnackbar({
        open: true,
        message: 'حدث خطأ أثناء نشر المنتجات',
        severity: 'error',
      });
    }
  };

  const handleStoreToggle = (storeId) => {
    setSelectedStores((prev) =>
      prev.includes(storeId) ? prev.filter((id) => id !== storeId) : [...prev, storeId],
    );
  };

  const handleSelectAllStores = (event) => {
    if (event.target.checked) {
      setSelectedStores(subStores.map((s) => s.id));
    } else {
      setSelectedStores([]);
    }
  };

  const handlePriceChange = (productId, storeId, price) => {
    const key = `${productId}-${storeId}`;
    setStorePrices((prev) => ({
      ...prev,
      [key]: parseFloat(price) || 0,
    }));
  };

  const getProductPublishStatus = (productId) => {
    const published = publishedProducts.filter((p) => p.productId === productId);
    if (published.length === 0) return { status: 'notPublished', count: 0 };
    return { status: 'published', count: published.length };
  };

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const publishedCount = publishedProducts.length;
    const uniquePublishedProducts = new Set(publishedProducts.map((p) => p.productId)).size;
    const totalStores = subStores.length;
    const publishedStores = new Set(publishedProducts.map((p) => p.storeId)).size;
    const totalRevenue = publishedProducts.reduce((sum, p) => sum + (p.mainStorePrice || 0), 0);

    return {
      totalProducts,
      publishedCount,
      uniquePublishedProducts,
      totalStores,
      publishedStores,
      totalRevenue,
    };
  }, [products, publishedProducts, subStores]);

  // توزيع النشر على المتاجر
  const storeDistribution = useMemo(() => {
    const distribution = {};
    publishedProducts.forEach((pub) => {
      if (!distribution[pub.storeId]) {
        distribution[pub.storeId] = {
          storeName: pub.storeName,
          count: 0,
        };
      }
      distribution[pub.storeId].count++;
    });
    return Object.values(distribution).sort((a, b) => b.count - a.count);
  }, [publishedProducts]);

  // أفضل المنتجات المنشورة
  const topPublishedProducts = useMemo(() => {
    const productCounts = {};
    publishedProducts.forEach((pub) => {
      if (!productCounts[pub.productId]) {
        productCounts[pub.productId] = {
          productId: pub.productId,
          productName: pub.productName,
          count: 0,
        };
      }
      productCounts[pub.productId].count++;
    });
    return Object.values(productCounts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [publishedProducts]);

  return (
    <PageContainer
      title="نشر المنتجات للمتاجر الفرعية"
      description="نشر المنتجات من النظام الرئيسي للمتاجر الفرعية بسعر المتجر الرئيسي"
    >
      <Breadcrumb title="نشر المنتجات للمتاجر الفرعية" items={BCrumb} />

      {/* Enhanced Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 3,
              height: '100%',
              position: 'relative',
              overflow: 'visible',
              background: `linear-gradient(135deg, ${alpha(
                theme.palette.primary.main,
                0.1,
              )} 0%, ${alpha(theme.palette.primary.main, 0.05)} 100%)`,
              border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.3)}`,
              },
            }}
          >
            <CardContent>
              <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    إجمالي المنتجات
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: 'primary.main', mb: 0.5 }}>
                    {stats.totalProducts}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    متاح للنشر
                  </Typography>
                </Box>
                <Avatar
                  sx={{
                    bgcolor: 'primary.main',
                    width: 64,
                    height: 64,
                    boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.4)}`,
                  }}
                >
                  <InventoryIcon />
                </Avatar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 3,
              height: '100%',
              position: 'relative',
              overflow: 'visible',
              background: `linear-gradient(135deg, ${alpha(
                theme.palette.success.main,
                0.1,
              )} 0%, ${alpha(theme.palette.success.main, 0.05)} 100%)`,
              border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: `0 8px 24px ${alpha(theme.palette.success.main, 0.3)}`,
              },
            }}
          >
            <CardContent>
              <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    المنتجات المنشورة
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: 'success.main', mb: 0.5 }}>
                    {stats.uniquePublishedProducts}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    في {stats.publishedStores} متجر
                  </Typography>
                </Box>
                <Avatar
                  sx={{
                    bgcolor: 'success.main',
                    width: 64,
                    height: 64,
                    boxShadow: `0 4px 12px ${alpha(theme.palette.success.main, 0.4)}`,
                  }}
                >
                  <CheckCircleIcon />
                </Avatar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 3,
              height: '100%',
              position: 'relative',
              overflow: 'visible',
              background: `linear-gradient(135deg, ${alpha(
                theme.palette.warning.main,
                0.1,
              )} 0%, ${alpha(theme.palette.warning.main, 0.05)} 100%)`,
              border: `1px solid ${alpha(theme.palette.warning.main, 0.2)}`,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: `0 8px 24px ${alpha(theme.palette.warning.main, 0.3)}`,
              },
            }}
          >
            <CardContent>
              <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    المتاجر الفرعية
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: 'warning.main', mb: 0.5 }}>
                    {stats.totalStores}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    متاح للنشر
                  </Typography>
                </Box>
                <Avatar
                  sx={{
                    bgcolor: 'warning.main',
                    width: 64,
                    height: 64,
                    boxShadow: `0 4px 12px ${alpha(theme.palette.warning.main, 0.4)}`,
                  }}
                >
                  <StoreIcon />
                </Avatar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 3,
              height: '100%',
              position: 'relative',
              overflow: 'visible',
              background: `linear-gradient(135deg, ${alpha(
                theme.palette.info.main,
                0.1,
              )} 0%, ${alpha(theme.palette.info.main, 0.05)} 100%)`,
              border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: `0 8px 24px ${alpha(theme.palette.info.main, 0.3)}`,
              },
            }}
          >
            <CardContent>
              <Stack direction="row" spacing={2} alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    عمليات النشر
                  </Typography>
                  <Typography variant="h3" sx={{ fontWeight: 700, color: 'info.main', mb: 0.5 }}>
                    {stats.publishedCount}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    إجمالي عمليات النشر
                  </Typography>
                </Box>
                <Avatar
                  sx={{
                    bgcolor: 'info.main',
                    width: 64,
                    height: 64,
                    boxShadow: `0 4px 12px ${alpha(theme.palette.info.main, 0.4)}`,
                  }}
                >
                  <SyncIcon />
                </Avatar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Additional Stats Row */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  mb: 2,
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  توزيع النشر على المتاجر
                </Typography>
                <BarChartIcon color="primary" />
              </Box>
              {storeDistribution.length === 0 ? (
                <Box sx={{ py: 4, textAlign: 'center' }}>
                  <StoreIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="body2" color="text.secondary">
                    لا توجد بيانات نشر
                  </Typography>
                </Box>
              ) : (
                <Stack spacing={2}>
                  {storeDistribution.map((item, index) => (
                    <Box key={index}>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          mb: 1,
                        }}
                      >
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {item.storeName}
                        </Typography>
                        <Chip label={item.count} size="small" color="primary" />
                      </Box>
                      <LinearProgress
                        variant="determinate"
                        value={(item.count / stats.publishedCount) * 100}
                        sx={{
                          height: 8,
                          borderRadius: 4,
                          bgcolor: alpha(theme.palette.primary.main, 0.1),
                          '& .MuiLinearProgress-bar': {
                            bgcolor: 'primary.main',
                          },
                        }}
                      />
                    </Box>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  mb: 2,
                }}
              >
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  أفضل المنتجات المنشورة
                </Typography>
                <TrendingUpIcon color="success" />
              </Box>
              {topPublishedProducts.length === 0 ? (
                <Box sx={{ py: 4, textAlign: 'center' }}>
                  <InventoryIcon sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="body2" color="text.secondary">
                    لا توجد منتجات منشورة
                  </Typography>
                </Box>
              ) : (
                <List>
                  {topPublishedProducts.map((item, index) => (
                    <React.Fragment key={item.productId}>
                      <ListItem
                        sx={{
                          px: 0,
                          py: 1.5,
                          '&:hover': {
                            bgcolor: 'action.hover',
                            borderRadius: 1,
                          },
                        }}
                      >
                        <ListItemAvatar>
                          <Avatar
                            sx={{
                              bgcolor:
                                index === 0
                                  ? 'warning.main'
                                  : index === 1
                                  ? 'info.main'
                                  : index === 2
                                  ? 'success.main'
                                  : 'primary.light',
                            }}
                          >
                            {index === 0
                              ? '🥇'
                              : index === 1
                              ? '🥈'
                              : index === 2
                              ? '🥉'
                              : index + 1}
                          </Avatar>
                        </ListItemAvatar>
                        <MuiListItemText
                          primary={
                            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                              {item.productName}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="caption" color="text.secondary">
                              منشور في {item.count} متجر
                            </Typography>
                          }
                        />
                        <Chip label={item.count} size="small" color="primary" />
                      </ListItem>
                      {index < topPublishedProducts.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Enhanced Filters */}
      <Paper
        sx={{
          p: 3,
          mb: 3,
          background: `linear-gradient(135deg, ${alpha(
            theme.palette.primary.main,
            0.02,
          )} 0%, ${alpha(theme.palette.secondary.main, 0.02)} 100%)`,
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="البحث في المنتجات..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'background.paper',
                },
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <FormControl fullWidth size="small">
              <InputLabel>حالة النشر</InputLabel>
              <Select
                value={statusFilter}
                label="حالة النشر"
                onChange={(e) => setStatusFilter(e.target.value)}
                sx={{
                  bgcolor: 'background.paper',
                }}
              >
                <MenuItem value="all">الكل</MenuItem>
                <MenuItem value="published">منشور</MenuItem>
                <MenuItem value="notPublished">غير منشور</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 5 }}>
            <Stack direction="row" spacing={2} justifyContent="flex-end">
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={handleRefresh}
                disabled={isRefreshing}
              >
                تحديث
              </Button>
              <Button
                variant="contained"
                startIcon={<PublishIcon />}
                onClick={() => {
                  if (selectedProducts.length === 0) {
                    setSnackbar({
                      open: true,
                      message: 'يرجى اختيار منتج واحد على الأقل',
                      severity: 'warning',
                    });
                    return;
                  }
                  setOpenPublishDialog(true);
                }}
                disabled={selectedProducts.length === 0}
                sx={{
                  bgcolor: 'primary.main',
                  '&:hover': {
                    bgcolor: 'primary.dark',
                  },
                }}
              >
                نشر المنتجات المحددة ({selectedProducts.length})
              </Button>
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      {/* Products Table */}
      <Paper
        sx={{
          overflow: 'hidden',
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        }}
      >
        <Toolbar
          sx={{
            borderBottom: 1,
            borderColor: 'divider',
            bgcolor: alpha(theme.palette.primary.main, 0.02),
          }}
        >
          <Typography variant="h6" sx={{ flex: 1, fontWeight: 700 }}>
            المنتجات المتاحة للنشر
          </Typography>
          {selectedProducts.length > 0 && (
            <Chip
              label={`${selectedProducts.length} منتج محدد`}
              color="primary"
              sx={{ mr: 2, fontWeight: 600 }}
            />
          )}
        </Toolbar>

        {loading ? (
          <Box sx={{ p: 3 }}>
            <LinearProgress sx={{ mb: 2 }} />
            {[...Array(5)].map((_, index) => (
              <Skeleton key={index} height={80} sx={{ mb: 2 }} />
            ))}
          </Box>
        ) : filteredAndSortedProducts.length === 0 ? (
          <Box sx={{ p: 6, textAlign: 'center' }}>
            <InventoryIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              لا توجد منتجات متاحة
            </Typography>
            <Typography variant="body2" color="text.secondary">
              قم بإضافة منتجات من النظام الرئيسي أولاً
            </Typography>
          </Box>
        ) : (
          <>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: alpha(theme.palette.primary.main, 0.02) }}>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={
                        selectedProducts.length === filteredAndSortedProducts.length &&
                        filteredAndSortedProducts.length > 0
                      }
                      indeterminate={
                        selectedProducts.length > 0 &&
                        selectedProducts.length < filteredAndSortedProducts.length
                      }
                      onChange={handleSelectAll}
                    />
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'name'}
                      direction={sortBy === 'name' ? sortOrder : 'asc'}
                      onClick={() => handleSort('name')}
                    >
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        اسم المنتج
                      </Typography>
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      SKU
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'storeCostPrice'}
                      direction={sortBy === 'storeCostPrice' ? sortOrder : 'asc'}
                      onClick={() => handleSort('storeCostPrice')}
                    >
                      <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                        سعر المتجر الرئيسي
                      </Typography>
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      حالة النشر
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      الإجراءات
                    </Typography>
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredAndSortedProducts
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((product) => {
                    const publishStatus = getProductPublishStatus(product.id);
                    return (
                      <TableRow
                        key={product.id}
                        hover
                        sx={{
                          '&:hover': {
                            bgcolor: alpha(theme.palette.primary.main, 0.02),
                          },
                        }}
                      >
                        <TableCell padding="checkbox">
                          <Checkbox
                            checked={selectedProducts.includes(product.id)}
                            onChange={() => handleSelectProduct(product.id)}
                          />
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            {product.mainImage ? (
                              <Avatar
                                src={product.mainImage}
                                variant="rounded"
                                sx={{
                                  width: 64,
                                  height: 64,
                                  border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                                }}
                              />
                            ) : (
                              <Avatar
                                variant="rounded"
                                sx={{
                                  width: 64,
                                  height: 64,
                                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                                  border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                                }}
                              >
                                <InventoryIcon />
                              </Avatar>
                            )}
                            <Box>
                              <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 0.5 }}>
                                {product.name?.ar || product.name?.en || 'بدون اسم'}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {product.mainCategory || 'بدون قسم'}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                            {product.sku || '-'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="h6" sx={{ fontWeight: 700, color: 'success.main' }}>
                            {(product.storeCostPrice || product.wholesalePrice || 0).toLocaleString(
                              'en-US',
                              {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              },
                            )}{' '}
                            ر.س
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            سعر النشر للمتاجر الفرعية
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {publishStatus.status === 'published' ? (
                            <Chip
                              label={`منشور في ${publishStatus.count} متجر`}
                              size="small"
                              color="success"
                              icon={<CheckCircleIcon />}
                              sx={{ fontWeight: 600 }}
                            />
                          ) : (
                            <Chip label="غير منشور" size="small" color="default" />
                          )}
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={0.5} justifyContent="flex-end">
                            <Tooltip title="عرض التفاصيل">
                              <IconButton
                                size="small"
                                onClick={() => {
                                  setSelectedProduct(product);
                                  setOpenViewDialog(true);
                                }}
                                sx={{
                                  '&:hover': {
                                    bgcolor: alpha(theme.palette.info.main, 0.1),
                                    color: 'info.main',
                                  },
                                }}
                              >
                                <ViewIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="نشر">
                              <IconButton
                                size="small"
                                color="primary"
                                onClick={() => {
                                  setSelectedProducts([product.id]);
                                  setOpenPublishDialog(true);
                                }}
                                sx={{
                                  '&:hover': {
                                    bgcolor: alpha(theme.palette.primary.main, 0.1),
                                  },
                                }}
                              >
                                <PublishIcon />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    );
                  })}
              </TableBody>
            </Table>
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={filteredAndSortedProducts.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </>
        )}
      </Paper>

      {/* Enhanced Publish Dialog */}
      <Dialog
        open={openPublishDialog}
        onClose={() => {
          if (!loading) {
            setOpenPublishDialog(false);
            setStorePrices({});
          }
        }}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
          },
        }}
      >
        <DialogTitle
          sx={{
            bgcolor: alpha(theme.palette.primary.main, 0.05),
            borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48 }}>
              <PublishIcon />
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                نشر المنتجات للمتاجر الفرعية
              </Typography>
              <Typography variant="body2" color="text.secondary">
                اختر المتاجر الفرعية وقم بتعيين الأسعار
              </Typography>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Tabs value={publishTab} onChange={(e, v) => setPublishTab(v)} sx={{ mb: 3 }}>
            <Tab label="اختيار المتاجر" />
            <Tab label="تعيين الأسعار" />
            <Tab label="مراجعة النشر" />
          </Tabs>

          {publishTab === 0 && (
            <Box>
              <Alert severity="info" sx={{ mb: 3 }}>
                سيتم نشر {selectedProducts.length} منتج للمتاجر الفرعية المحددة
              </Alert>

              <Box sx={{ mb: 2 }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    mb: 2,
                  }}
                >
                  <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                    المتاجر الفرعية ({subStores.length})
                  </Typography>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={selectedStores.length === subStores.length && subStores.length > 0}
                        indeterminate={
                          selectedStores.length > 0 && selectedStores.length < subStores.length
                        }
                        onChange={handleSelectAllStores}
                      />
                    }
                    label="تحديد الكل"
                  />
                </Box>
                <List>
                  {subStores.map((store) => (
                    <ListItem
                      key={store.id}
                      sx={{
                        mb: 1,
                        borderRadius: 1,
                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        '&:hover': {
                          bgcolor: alpha(theme.palette.primary.main, 0.02),
                        },
                      }}
                    >
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'primary.light' }}>
                          <StoreIcon />
                        </Avatar>
                      </ListItemAvatar>
                      <MuiListItemText
                        primary={
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            {store.name || store.nameEn || 'بدون اسم'}
                          </Typography>
                        }
                        secondary={`الكود: ${store.code || store.id} • ${
                          store.status === 'active' ? 'نشط' : 'غير نشط'
                        }`}
                      />
                      <ListItemSecondaryAction>
                        <Switch
                          checked={selectedStores.includes(store.id)}
                          onChange={() => handleStoreToggle(store.id)}
                          color="primary"
                        />
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
              </Box>
            </Box>
          )}

          {publishTab === 1 && (
            <Box>
              <Alert severity="warning" sx={{ mb: 3 }}>
                يمكنك تعيين سعر مخصص لكل منتج في كل متجر. إذا لم تقم بتعيين سعر، سيتم استخدام السعر
                الافتراضي.
              </Alert>

              {products
                .filter((p) => selectedProducts.includes(p.id))
                .map((product) => (
                  <Accordion key={product.id} defaultExpanded sx={{ mb: 2 }}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, width: '100%' }}>
                        {product.mainImage && (
                          <Avatar
                            src={product.mainImage}
                            variant="rounded"
                            sx={{ width: 48, height: 48 }}
                          />
                        )}
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                            {product.name?.ar || product.name?.en || 'بدون اسم'}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            السعر الافتراضي:{' '}
                            {(product.storeCostPrice || product.wholesalePrice || 0).toLocaleString(
                              'en-US',
                              {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              },
                            )}{' '}
                            ر.س
                          </Typography>
                        </Box>
                      </Box>
                    </AccordionSummary>
                    <AccordionDetails>
                      <Stack spacing={2}>
                        {selectedStores.map((storeId) => {
                          const store = subStores.find((s) => s.id === storeId);
                          const key = `${product.id}-${storeId}`;
                          const defaultPrice =
                            product.storeCostPrice || product.wholesalePrice || 0;
                          const currentPrice = storePrices[key] || defaultPrice;

                          return (
                            <Box
                              key={storeId}
                              sx={{
                                p: 2,
                                borderRadius: 1,
                                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                                bgcolor: alpha(theme.palette.primary.main, 0.02),
                              }}
                            >
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                                <StoreIcon color="primary" />
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                  {store?.name || store?.nameEn || 'متجر غير معروف'}
                                </Typography>
                              </Box>
                              <TextField
                                fullWidth
                                size="small"
                                label="السعر المخصص"
                                type="number"
                                value={currentPrice}
                                onChange={(e) =>
                                  handlePriceChange(product.id, storeId, e.target.value)
                                }
                                InputProps={{
                                  endAdornment: <Typography variant="body2">ر.س</Typography>,
                                }}
                                helperText={
                                  currentPrice !== defaultPrice
                                    ? `الفرق: ${(currentPrice - defaultPrice).toLocaleString(
                                        'en-US',
                                        {
                                          minimumFractionDigits: 2,
                                          maximumFractionDigits: 2,
                                        },
                                      )} ر.س`
                                    : 'السعر الافتراضي'
                                }
                              />
                            </Box>
                          );
                        })}
                      </Stack>
                    </AccordionDetails>
                  </Accordion>
                ))}
            </Box>
          )}

          {publishTab === 2 && (
            <Box>
              <Alert severity="success" sx={{ mb: 3 }}>
                مراجعة المعلومات قبل النشر
              </Alert>

              <Box sx={{ mb: 3 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
                  ملخص النشر
                </Typography>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Card variant="outlined" sx={{ p: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        عدد المنتجات
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {selectedProducts.length}
                      </Typography>
                    </Card>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <Card variant="outlined" sx={{ p: 2 }}>
                      <Typography variant="body2" color="text.secondary">
                        عدد المتاجر
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {selectedStores.length}
                      </Typography>
                    </Card>
                  </Grid>
                </Grid>
              </Box>

              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2 }}>
                  المنتجات المحددة
                </Typography>
                <Stack spacing={1}>
                  {products
                    .filter((p) => selectedProducts.includes(p.id))
                    .map((product) => (
                      <Card key={product.id} variant="outlined" sx={{ p: 2 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          {product.mainImage && (
                            <Avatar
                              src={product.mainImage}
                              variant="rounded"
                              sx={{ width: 48, height: 48 }}
                            />
                          )}
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {product.name?.ar || product.name?.en || 'بدون اسم'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              SKU: {product.sku || '-'}
                            </Typography>
                          </Box>
                          <Typography variant="h6" sx={{ fontWeight: 700, color: 'success.main' }}>
                            {(product.storeCostPrice || product.wholesalePrice || 0).toLocaleString(
                              'en-US',
                              {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              },
                            )}{' '}
                            ر.س
                          </Typography>
                        </Box>
                      </Card>
                    ))}
                </Stack>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions
          sx={{
            p: 3,
            pt: 2,
            borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            bgcolor: alpha(theme.palette.primary.main, 0.02),
          }}
        >
          <Button
            onClick={() => {
              if (!loading) {
                setOpenPublishDialog(false);
                setStorePrices({});
                setPublishTab(0);
              }
            }}
            variant="outlined"
            disabled={loading}
          >
            إلغاء
          </Button>
          {publishTab > 0 && (
            <Button onClick={() => setPublishTab(publishTab - 1)} variant="outlined">
              السابق
            </Button>
          )}
          {publishTab < 2 ? (
            <Button
              onClick={() => setPublishTab(publishTab + 1)}
              variant="contained"
              disabled={selectedStores.length === 0}
            >
              التالي
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={handlePublish}
              disabled={loading || selectedStores.length === 0}
              startIcon={loading ? <LinearProgress size={20} /> : <PublishIcon />}
            >
              {loading ? 'جاري النشر...' : 'نشر المنتجات'}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Enhanced View Product Dialog */}
      <Dialog
        open={openViewDialog}
        onClose={() => setOpenViewDialog(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
          },
        }}
      >
        <DialogTitle
          sx={{
            bgcolor: alpha(theme.palette.info.main, 0.05),
            borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Avatar sx={{ bgcolor: 'info.main', width: 48, height: 48 }}>
              <ViewIcon />
            </Avatar>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                تفاصيل المنتج
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {selectedProduct?.name?.ar || selectedProduct?.name?.en || 'بدون اسم'}
              </Typography>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          {selectedProduct && (
            <Grid container spacing={3}>
              {selectedProduct.mainImage && (
                <Grid size={12}>
                  <Box sx={{ textAlign: 'center', mb: 2 }}>
                    <Avatar
                      src={selectedProduct.mainImage}
                      variant="rounded"
                      sx={{
                        width: 200,
                        height: 200,
                        mx: 'auto',
                        border: `2px solid ${alpha(theme.palette.divider, 0.2)}`,
                      }}
                    />
                  </Box>
                </Grid>
              )}
              <Grid size={{ xs: 12, md: 6 }}>
                <Card variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    SKU
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 600, fontFamily: 'monospace' }}>
                    {selectedProduct.sku || '-'}
                  </Typography>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Card variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    سعر المتجر الرئيسي
                  </Typography>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: 'success.main' }}>
                    {(
                      selectedProduct.storeCostPrice ||
                      selectedProduct.wholesalePrice ||
                      0
                    ).toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}{' '}
                    ر.س
                  </Typography>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Card variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    القسم الرئيسي
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {selectedProduct.mainCategory || '-'}
                  </Typography>
                </Card>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Card variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    القسم الفرعي
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {selectedProduct.subCategory || '-'}
                  </Typography>
                </Card>
              </Grid>
              <Grid size={12}>
                <Card variant="outlined" sx={{ p: 2 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    المتاجر المنشور فيها
                  </Typography>
                  {publishedProducts.filter((p) => p.productId === selectedProduct.id).length ===
                  0 ? (
                    <Typography variant="body2" color="text.secondary">
                      لم يتم النشر في أي متجر
                    </Typography>
                  ) : (
                    <Stack direction="row" spacing={1} flexWrap="wrap">
                      {publishedProducts
                        .filter((p) => p.productId === selectedProduct.id)
                        .map((pub) => (
                          <Chip
                            key={pub.id}
                            label={
                              <Box>
                                <Typography variant="caption" sx={{ fontWeight: 600 }}>
                                  {pub.storeName}
                                </Typography>
                                <Typography
                                  variant="caption"
                                  color="text.secondary"
                                  display="block"
                                >
                                  {pub.mainStorePrice.toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  })}{' '}
                                  ر.س
                                </Typography>
                              </Box>
                            }
                            color="success"
                            sx={{ mb: 1 }}
                          />
                        ))}
                    </Stack>
                  )}
                </Card>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions
          sx={{
            p: 3,
            pt: 2,
            borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          }}
        >
          <Button onClick={() => setOpenViewDialog(false)} variant="outlined">
            إغلاق
          </Button>
        </DialogActions>
      </Dialog>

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
          sx={{ minWidth: 300 }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </PageContainer>
  );
};

export default ProductPublishing;
