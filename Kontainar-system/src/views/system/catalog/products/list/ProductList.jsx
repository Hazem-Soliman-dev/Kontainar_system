import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import productsAPI from '../../../../../api/system/products';
import authAPI from '../../../../../api/auth';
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
  Breadcrumbs,
  Link,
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
  Stack,
  Avatar,
  LinearProgress,
  Checkbox,
  TableSortLabel,
  Menu,
  ListItemText,
  Divider,
  Pagination,
} from '@mui/material';
import {
  Add as AddIcon,
  EditOutlined as EditIcon,
  DeleteOutline as DeleteIcon,
  VisibilityOutlined as ViewIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Save as SaveIcon,
  Home as HomeIcon,
  Inventory as InventoryIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Download as DownloadIcon,
  ViewColumn as ViewColumnIcon,
  DensityMedium as DensityMediumIcon,
  DensitySmall as DensitySmallIcon,
  Refresh as RefreshIcon,
  MoreVert as MoreVertIcon,
  ViewModule as ViewModuleIcon,
  TableChart as TableChartIcon,
  Close as CloseIcon,
  UploadFile as UploadIcon,
} from '@mui/icons-material';

const ProductList = () => {
  const navigate = useNavigate();
  // Initialize state from localStorage
  const [page, setPage] = useState(() => {
    const saved = localStorage.getItem('productListPage');
    return saved ? parseInt(saved, 10) : 0;
  });
  const [rowsPerPage, setRowsPerPage] = useState(() => {
    const saved = localStorage.getItem('productListRowsPerPage');
    return saved ? parseInt(saved, 10) : 12;
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState(() => {
    return localStorage.getItem('productListStatusFilter') || 'all';
  });
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedItems, setSelectedItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [sortBy, setSortBy] = useState(() => {
    return localStorage.getItem('productListSortBy') || 'name';
  });
  const [sortOrder, setSortOrder] = useState(() => {
    return localStorage.getItem('productListSortOrder') || 'asc';
  });
  const [density, setDensity] = useState('medium');
  const [columnVisibility, setColumnVisibility] = useState({
    sku: true,
    barcode: false,
    category: true,
    subCategory: false,
    brand: true,
    price: true,
    stock: true,
    status: true,
    createdAt: true,
    updatedAt: true,
  });
  const [viewDrawer, setViewDrawer] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [products, setProducts] = useState([]);
  const [viewMode, setViewMode] = useState(() => {
    return localStorage.getItem('productListViewMode') || 'table';
  });
  const fileInputRef = useRef(null);
  /* Processing Dialog State */
  const [processingState, setProcessingState] = useState({
    open: false,
    type: 'idle', // 'import' | 'export'
    progress: 0,
    status: '',
    total: 0,
    current: 0,
  });
  const abortControllerRef = useRef(null);

  // Persist state changes
  useEffect(() => {
    localStorage.setItem('productListPage', page.toString());
  }, [page]);

  useEffect(() => {
    localStorage.setItem('productListRowsPerPage', rowsPerPage.toString());
  }, [rowsPerPage]);

  useEffect(() => {
    localStorage.setItem('productListViewMode', viewMode);
  }, [viewMode]);

  useEffect(() => {
    localStorage.setItem('productListSortBy', sortBy);
  }, [sortBy]);

  useEffect(() => {
    localStorage.setItem('productListSortOrder', sortOrder);
  }, [sortOrder]);

  useEffect(() => {
    localStorage.setItem('productListStatusFilter', statusFilter);
  }, [statusFilter]);

  const [totalProducts, setTotalProducts] = useState(0);
  const [stats, setStats] = useState({ total: 0, active: 0, lowStock: 0, outOfStock: 0 });
  const [statsLoading, setStatsLoading] = useState(false);

  // تحميل المنتجات من API
  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const params = {
        page: page + 1, // API uses 1-based indexing
        per_page: rowsPerPage,
        sort_by: sortBy,
        sort_order: sortOrder,
      };

      if (searchTerm) {
        params.search = searchTerm;
      }

      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }

      const response = await productsAPI.getAll(params);

      // Laravel API Resource format: { data: [...], meta: { total, ... }, links: {...} }
      if (response.data) {
        setProducts(response.data); // Products are in response.data
        setTotalProducts(response.meta?.total || response.data.length || 0); // Total is in response.meta.total
      } else {
        // Direct array response (fallback)
        setProducts(response || []);
        setTotalProducts(response?.length || 0);
      }
    } catch (error) {
      console.error('Error loading products:', error);
      setError(error.message || 'حدث خطأ أثناء تحميل المنتجات');
      setProducts([]);
      notify(error.message || 'حدث خطأ أثناء تحميل المنتجات', 'error');
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, sortBy, sortOrder, searchTerm, statusFilter]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  // تحميل الإحصائيات من API
  const loadStatistics = useCallback(async () => {
    try {
      setStatsLoading(true);
      const response = await productsAPI.getStatistics();
      if (response.success && response.data) {
        setStats({
          total: response.data.total || 0,
          active: response.data.active || 0,
          lowStock: response.data.lowStock || 0,
          outOfStock: response.data.outOfStock || 0,
        });
      }
    } catch (error) {
      console.error('Error loading statistics:', error);
      // Fallback to current page stats if API fails
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStatistics();
  }, [loadStatistics]);

  // الاستماع لتحديثات المنتجات
  useEffect(() => {
    const handleProductsUpdate = () => {
      loadProducts();
      loadStatistics();
    };

    window.addEventListener('productsUpdated', handleProductsUpdate);
    return () => {
      window.removeEventListener('productsUpdated', handleProductsUpdate);
    };
  }, [loadProducts, loadStatistics]);

  // Scroll to last edited product on load
  useEffect(() => {
    if (!loading && products.length > 0) {
      const lastId = localStorage.getItem('lastEditedProductId');
      if (lastId) {
        // Validation to ensure the product is in the current list
        const productExists = products.some((p) => p.id.toString() === lastId.toString());
        if (productExists) {
          // Small timeout to ensure rendering is complete
          setTimeout(() => {
            const element = document.getElementById(`product-row-${lastId}`);
            if (element) {
              element.scrollIntoView({ behavior: 'smooth', block: 'center' });
              // Optional: Highlight effect
              element.style.transition = 'background-color 0.5s';
              element.style.backgroundColor = 'rgba(25, 118, 210, 0.1)';
              setTimeout(() => {
                element.style.backgroundColor = '';
                localStorage.removeItem('lastEditedProductId');
              }, 2000);
            }
          }, 500);
        }
      }
    }
  }, [loading, products]);

  // إزالة aria-hidden من root عند فتح Dialog
  useEffect(() => {
    if (viewDrawer || processingState.open) {
      // استخدام setTimeout لضمان تنفيذ الكود بعد أن يضيف MUI aria-hidden
      const timer = setTimeout(() => {
        const root = document.getElementById('root');
        if (root && root.hasAttribute('aria-hidden')) {
          root.removeAttribute('aria-hidden');
        }
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [viewDrawer, processingState.open]);

  const notify = (message, severity = 'success') => {
    setSnackbar({
      open: true,
      message,
      severity,
    });
  };

  const handleChangePage = useCallback(
    (event, newPage) => {
      setPage(newPage);
    },
    [page],
  );

  const handleChangeRowsPerPage = useCallback((event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  }, []);

  // تعديل rowsPerPage تلقائياً عند تغيير viewMode
  // تعديل rowsPerPage تلقائياً عند تغيير viewMode
  // استخدام useRef لتجنب إعادة تعيين الصفحة عند التحميل الأولي
  const prevViewModeRef = useRef(viewMode);

  useEffect(() => {
    // تخطي التنفيذ إذا لم يتغير الوضع
    if (prevViewModeRef.current === viewMode) {
      return;
    }

    // تحديث المرجع
    prevViewModeRef.current = viewMode;

    if (viewMode === 'kanban') {
      const kanbanOptions = [12, 24, 48, 96];
      setRowsPerPage((prev) => {
        if (!kanbanOptions.includes(prev)) return 12;
        return prev;
      });
    } else {
      // Table supports 12 too now
      const tableOptions = [5, 10, 12, 25, 50];
      setRowsPerPage((prev) => {
        if (!tableOptions.includes(prev)) return 12; // Default to 12
        return prev;
      });
    }

    // إعادة تعيين الصفحة فقط عند تغيير الوضع فعلياً
    setPage(0);
  }, [viewMode]);

  // استخراج الفئات والأقسام من المنتجات
  const categories = useMemo(() => {
    const cats = new Set();
    products.forEach((product) => {
      const cat =
        product.main_category?.name ||
        product.mainCategory?.name ||
        (typeof product.main_category === 'string' ? product.main_category : null) ||
        (typeof product.mainCategory === 'string' ? product.mainCategory : null);
      if (cat) cats.add(cat);
    });
    return Array.from(cats).sort();
  }, [products]);

  const filteredData = useMemo(() => {
    return products.filter((item) => {
      const nameAr = item.name?.ar || '';
      const nameEn = item.name?.en || '';
      const sku = item.sku || '';
      const category =
        item.main_category?.name ||
        item.mainCategory?.name ||
        (typeof item.main_category === 'string' ? item.main_category : null) ||
        (typeof item.mainCategory === 'string' ? item.mainCategory : '') ||
        '';
      const subCategory =
        item.sub_category?.name ||
        item.subCategory?.name ||
        (typeof item.sub_category === 'string' ? item.sub_category : null) ||
        (typeof item.subCategory === 'string' ? item.subCategory : '') ||
        '';

      const matchesSearch =
        nameAr.toLowerCase().includes(searchTerm.toLowerCase()) ||
        nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
        category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        subCategory.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && item.status === 'active') ||
        (statusFilter === 'inactive' && item.status === 'inactive') ||
        (statusFilter === 'draft' && item.status === 'draft') ||
        (statusFilter === 'out_of_stock' && (!item.stock || parseFloat(item.stock) === 0));

      const mainCategoryName = category;
      const matchesCategory = categoryFilter === 'all' || mainCategoryName === categoryFilter;

      return matchesSearch && matchesStatus && matchesCategory;
    });
  }, [products, searchTerm, statusFilter, categoryFilter]);

  // Reset page if it's out of bounds after filtering
  useEffect(() => {
    if (loading) return;
    const maxPage = Math.max(0, Math.ceil(totalProducts / rowsPerPage) - 1);
    if (page > maxPage) {
      setPage(maxPage);
    }
  }, [totalProducts, rowsPerPage, page, loading]);

  const handleSelectAll = useCallback(
    (event) => {
      if (event.target.checked) {
        setSelectedItems(filteredData.map((item) => item.id));
      } else {
        setSelectedItems([]);
      }
    },
    [filteredData],
  );

  const handleSelectItem = useCallback((itemId) => {
    setSelectedItems((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId],
    );
  }, []);

  const handleBulkAction = useCallback(
    async (action) => {
      if (action === 'delete') {
        try {
          setLoading(true);
          // حذف جميع المنتجات المحددة
          const deletePromises = selectedItems.map((id) => productsAPI.delete(id));
          await Promise.all(deletePromises);

          setSelectedItems([]);
          notify(`تم حذف ${selectedItems.length} منتج بنجاح`);
          loadProducts(); // إعادة تحميل المنتجات
          window.dispatchEvent(new Event('productsUpdated'));
        } catch (error) {
          notify(error.message || 'حدث خطأ أثناء حذف المنتجات', 'error');
        } finally {
          setLoading(false);
        }
      } else if (action === 'activate') {
        try {
          setLoading(true);
          // تفعيل جميع المنتجات المحددة
          const updatePromises = selectedItems.map((id) =>
            productsAPI.update(id, { status: 'active' }),
          );
          await Promise.all(updatePromises);

          setSelectedItems([]);
          notify(`تم تفعيل ${selectedItems.length} منتج بنجاح`);
          loadProducts(); // إعادة تحميل المنتجات
          window.dispatchEvent(new Event('productsUpdated'));
        } catch (error) {
          notify(error.message || 'حدث خطأ أثناء تفعيل المنتجات', 'error');
        } finally {
          setLoading(false);
        }
      }
    },
    [selectedItems, loadProducts],
  );

  const handleSort = useCallback(
    (property) => {
      const isAsc = sortBy === property && sortOrder === 'asc';
      setSortOrder(isAsc ? 'desc' : 'asc');
      setSortBy(property);
    },
    [sortBy, sortOrder],
  );

  const handleView = useCallback((product, event) => {
    // إزالة focus من العنصر الذي تم الضغط عليه
    if (event && event.currentTarget && event.currentTarget.blur) {
      event.currentTarget.blur();
    }
    // إزالة focus من أي عنصر نشط
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
    // إزالة aria-hidden من root إذا كان موجوداً قبل فتح Dialog
    setTimeout(() => {
      const root = document.getElementById('root');
      if (root && root.hasAttribute('aria-hidden')) {
        root.removeAttribute('aria-hidden');
      }
    }, 0);
    setSelectedProduct(product);
    setViewDrawer(true);
  }, []);

  const handleCloseViewDialog = useCallback(() => {
    // إزالة focus من أي عنصر نشط قبل إغلاق Dialog
    if (document.activeElement && document.activeElement.blur) {
      document.activeElement.blur();
    }
    // إزالة aria-hidden من root إذا كان موجوداً
    const root = document.getElementById('root');
    if (root && root.hasAttribute('aria-hidden')) {
      root.removeAttribute('aria-hidden');
    }
    setViewDrawer(false);
    // تأخير بسيط قبل مسح selectedProduct لضمان إغلاق Dialog أولاً
    setTimeout(() => {
      setSelectedProduct(null);
    }, 100);
  }, []);

  const handleEdit = useCallback(
    (product) => {
      localStorage.setItem('lastEditedProductId', product.id);
      navigate(`/system/catalog/products/create/${product.id}`);
    },
    [navigate],
  );

  const handleDelete = useCallback((product) => {
    setSelectedProduct(product);
    setOpenDeleteDialog(true);
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!selectedProduct) return;

    try {
      setLoading(true);
      const response = await productsAPI.delete(selectedProduct.id);

      if (response.success) {
        setOpenDeleteDialog(false);
        setSelectedProduct(null);
        notify('تم حذف المنتج بنجاح');
        loadProducts(); // إعادة تحميل المنتجات
        window.dispatchEvent(new Event('productsUpdated'));
      } else {
        throw new Error(response.message || 'حدث خطأ أثناء حذف المنتج');
      }
    } catch (error) {
      notify(error.message || 'حدث خطأ أثناء حذف المنتج', 'error');
    } finally {
      setLoading(false);
    }
  }, [selectedProduct, loadProducts]);

  const handleExport = useCallback(async () => {
    try {
      setProcessingState({
        open: true,
        type: 'export',
        progress: 0,
        status: 'جاري بدء التصدير... (Starting export...)',
        total: 0,
        current: 0,
      });

      let allProducts = [];
      let currentPage = 1;
      let lastPage = 1;
      const chunkSize = 50; // Use small chunk size to prevent server 500 errors

      // Initial fetch to get total pages
      const initialParams = {
        page: 1,
        per_page: chunkSize,
        sort_by: sortBy,
        sort_order: sortOrder,
        ...(searchTerm && { search: searchTerm }),
        ...(statusFilter !== 'all' && { status: statusFilter }),
      };

      const initialResponse = await productsAPI.getAll(initialParams);

      if (initialResponse.data) {
        allProducts = [...initialResponse.data];
        lastPage = initialResponse.meta?.last_page || 1;
        const total = initialResponse.meta?.total || allProducts.length;

        setProcessingState((prev) => ({
          ...prev,
          total: total,
          current: allProducts.length,
          status: `جاري تحميل البيانات (${allProducts.length} / ${total})...`,
        }));
      } else if (Array.isArray(initialResponse)) {
        // Fallback if API returns direct array (unlikely with pagination)
        allProducts = initialResponse;
        lastPage = 1;
        setProcessingState((prev) => ({
          ...prev,
          total: allProducts.length,
          current: allProducts.length,
          status: 'تم تحميل جميع البيانات...',
        }));
      }

      // Fetch remaining pages if any
      if (lastPage > 1) {
        for (let i = 2; i <= lastPage; i++) {
          setProcessingState((prev) => ({
            ...prev,
            status: `جاري جلب الصفحة ${i} من ${lastPage}...`,
          }));

          const params = {
            page: i,
            per_page: chunkSize,
            sort_by: sortBy,
            sort_order: sortOrder,
            ...(searchTerm && { search: searchTerm }),
            ...(statusFilter !== 'all' && { status: statusFilter }),
          };

          // Add small delay to allow UI update
          await new Promise((r) => setTimeout(r, 100));

          const response = await productsAPI.getAll(params);
          if (response.data) {
            allProducts = [...allProducts, ...response.data];
            setProcessingState((prev) => ({
              ...prev,
              current: allProducts.length,
              status: `تم تحميل ${allProducts.length} من ${prev.total} منتج...`,
            }));
          }
        }
      }

      if (allProducts.length === 0) {
        setProcessingState({
          open: false,
          type: 'idle',
          progress: 0,
          status: '',
          total: 0,
          current: 0,
        });
        notify('لا توجد منتجات لتصديرها', 'warning');
        return;
      }

      setProcessingState((prev) => ({
        ...prev,
        status: 'جاري إنشاء ملف Excel...',
      }));

      // Small delay for UI
      await new Promise((r) => setTimeout(r, 500));

      import('xlsx')
        .then((XLSX) => {
          const dataToExport = allProducts.map((product) => ({
            ID: product.id,
            'الاسم (عربي)': product.name?.ar || '',
            'Name (English)': product.name?.en || '',
            'الوصف (عربي)': product.description?.ar?.replace(/<[^>]*>?/gm, '') || '',
            'Description (English)': product.description?.en?.replace(/<[^>]*>?/gm, '') || '',
            SKU: product.sku,
            Barcode: product.barcode,
            'القسم الرئيسي':
              product.mainCategory?.name ||
              (typeof product.mainCategory === 'string' ? product.mainCategory : ''),
            'العلامة التجارية':
              product.brand?.name || (typeof product.brand === 'string' ? product.brand : ''),
            السعر: product.wholesalePrice || product.price,
            المخزون: product.stock,
            الحالة:
              product.status === 'active'
                ? 'نشط'
                : product.status === 'draft'
                ? 'مسودة'
                : 'غير نشط',
            'تاريخ الإضافة': new Date(product.createdAt).toLocaleDateString('ar-EG'),
          }));

          const ws = XLSX.utils.json_to_sheet(dataToExport);

          // Adjust column widths
          const wscols = [
            { wch: 5 }, // ID
            { wch: 30 }, // Name AR
            { wch: 30 }, // Name EN
            { wch: 40 }, // Desc AR
            { wch: 40 }, // Desc EN
            { wch: 15 }, // SKU
            { wch: 15 }, // Barcode
            { wch: 20 }, // Category
            { wch: 15 }, // Brand
            { wch: 10 }, // Price
            { wch: 10 }, // Stock
            { wch: 10 }, // Status
            { wch: 15 }, // Date
          ];
          ws['!cols'] = wscols;

          // Right-to-Left direction for the sheet
          if (!ws['!views']) ws['!views'] = [];
          ws['!views'].push({ rightToLeft: true });

          const wb = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(wb, ws, 'المنتجات');
          XLSX.writeFile(wb, `All_Products_${new Date().toISOString().split('T')[0]}.xlsx`);

          setProcessingState((prev) => ({
            ...prev,
            status: 'تم التصدير بنجاح! جاري الإغلاق...',
            current: prev.total, // Force full bar
          }));

          setTimeout(() => {
            setProcessingState({
              open: false,
              type: 'idle',
              progress: 0,
              status: '',
              total: 0,
              current: 0,
            });
            notify(`تم تصدير ${allProducts.length} منتج بنجاح`);
          }, 1500);
        })
        .catch((err) => {
          console.error('Failed to load xlsx:', err);
          setProcessingState({
            open: false,
            type: 'idle',
            progress: 0,
            status: '',
            total: 0,
            current: 0,
          });
          notify('فشل تحميل مكتبة التصدير', 'error');
        });
    } catch (error) {
      console.error(error);
      setProcessingState({
        open: false,
        type: 'idle',
        progress: 0,
        status: '',
        total: 0,
        current: 0,
      });
      notify('حدث خطأ أثناء جلب المنتجات للتصدير (Server Timeout/Error)', 'error');
    }
  }, [searchTerm, statusFilter, sortBy, sortOrder]);

  const handleDensityChange = useCallback((newDensity) => {
    setDensity(newDensity);
  }, []);

  const handleImportClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      setProcessingState({
        open: true,
        type: 'import',
        progress: 10,
        status: 'جاري قراءة الملف... (Reading file...)',
        total: 100, // Dummy total for parsing phase
        current: 10,
      });

      // Small delay for UI
      await new Promise((r) => setTimeout(r, 500));

      const XLSX = await import('xlsx');
      const reader = new FileReader();

      reader.onload = async (e) => {
        try {
          const data = new Uint8Array(e.target.result);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);

          if (jsonData.length === 0) {
            setProcessingState({
              open: false,
              type: 'idle',
              progress: 0,
              status: '',
              total: 0,
              current: 0,
            });
            notify('الملف فارغ (Empty file)', 'warning');
            return;
          }

          // --- 1. Fetch Existing Products for Duplicate Check ---
          setProcessingState((prev) => ({
            ...prev,
            status: 'جاري فحص المنتجات الموجودة (Checking duplicates)...',
            progress: 10,
          }));

          let existingSKUs = new Set();
          try {
            // Fetch all existing SKUs to prevent duplicates
            // Note: Optimally we would have a backend endpoint for this, but here we fetch chunked.
            let currentP = 1;
            let lastP = 1;
            const chunkSize = 100;
            const initialRes = await productsAPI.getAll({
              page: 1,
              per_page: chunkSize,
              fields: 'sku',
            });

            if (initialRes.data) {
              initialRes.data.forEach((p) => {
                if (p.sku) existingSKUs.add(String(p.sku).trim().toLowerCase());
              });
              lastP = initialRes.meta?.last_page || 1;
            }

            if (lastP > 1) {
              for (let i = 2; i <= lastP; i++) {
                const res = await productsAPI.getAll({
                  page: i,
                  per_page: chunkSize,
                  fields: 'sku',
                });
                if (res.data) {
                  res.data.forEach((p) => {
                    if (p.sku) existingSKUs.add(String(p.sku).trim().toLowerCase());
                  });
                }
                setProcessingState((prev) => ({
                  ...prev,
                  status: `جاري فحص التكرار... (${existingSKUs.size} منتجات موجودة)`,
                }));
              }
            }
          } catch (fetchErr) {
            console.error('Duplicate check skipped due to error:', fetchErr);
            notify('تنبيه: تعذر فحص التكرار بدقة (Network Error)', 'warning');
          }

          // --- 2. Filter & Map Data ---
          setProcessingState((prev) => ({
            ...prev,
            status: `جاري معالجة ${jsonData.length} منتج...`,
            total: jsonData.length,
            current: 0,
          }));

          await new Promise((r) => setTimeout(r, 300));

          // Helper to clean description (Text only, no HTML/Symbols)
          const cleanText = (text) => {
            if (!text) return '';
            let cleaned = String(text).replace(/<[^>]*>?/gm, ''); // Remove HTML
            return cleaned.trim();
          };

          const productsToImport = [];

          jsonData.forEach((row) => {
            const sku = (row['SKU'] || row['sku'] || '').toString().trim();

            // Check Duplicate
            if (sku && existingSKUs.has(sku.toLowerCase())) {
              return; // Skip existing product
            }

            const nameAr = row['الاسم (عربي)'] || row['name_ar'] || '';
            const nameEn = row['Name (English)'] || row['name_en'] || '';
            const descAr = cleanText(row['الوصف (عربي)'] || row['description_ar']);
            const descEn = cleanText(row['Description (English)'] || row['description_en']);

            // Map 'Price' to 'Suggested Price' (storeCostPrice)
            const sheetPrice = row['السعر'] || row['Price'] || row['price'] || 0;

            productsToImport.push({
              name: {
                ar: nameAr,
                en: nameEn,
              },
              description: {
                ar: descAr,
                en: descEn,
              },
              sku: sku,
              barcode: row['Barcode'] || row['barcode'],
              wholesale_price: sheetPrice, // Fallback base price
              storeCostPrice: sheetPrice, // Suggested Price
              stock: row['المخزون'] || row['Stock'] || row['stock'] || 0,
              status:
                row['الحالة'] === 'نشط' || row['Status'] === 'active' || row['status'] === 'active'
                  ? 'active'
                  : 'draft',
              main_category: row['القسم الرئيسي'] || row['Category'] || row['category'],
              brand: row['العلامة التجارية'] || row['Brand'] || row['brand'],
            });
          });

          if (productsToImport.length === 0) {
            setProcessingState({
              open: false,
              type: 'idle',
              progress: 0,
              status: '',
              total: 0,
              current: 0,
            });
            notify('جميع المنتجات في الملف موجودة مسبقاً (تم تخطيها)', 'info');
            return;
          }

          setProcessingState((prev) => ({
            ...prev,
            status: `جاري إرسال ${productsToImport.length} منتج جديد...`,
            current: Math.floor(prev.total / 2),
          }));

          const response = await productsAPI.import(productsToImport);

          if (response.success) {
            setProcessingState((prev) => ({
              ...prev,
              status: 'تم الاستيراد بنجاح! جاري التحديث...',
              current: prev.total,
            }));

            if (response.warnings && response.warnings.length > 0) {
              setTimeout(() => {
                response.warnings.forEach((warning) => {
                  notify(warning, 'warning', { autoHideDuration: 6000 });
                });
              }, 1000);
            }

            setTimeout(() => {
              setProcessingState({
                open: false,
                type: 'idle',
                progress: 0,
                status: '',
                total: 0,
                current: 0,
              });
              notify(`تم استيراد ${response.count} منتج بنجاح`, 'success');
              loadProducts();
              loadStatistics();
            }, 1000);
          } else {
            setProcessingState({
              open: false,
              type: 'idle',
              progress: 0,
              status: '',
              total: 0,
              current: 0,
            });
            notify(response.message || 'فشل الاستيراد', 'error');
          }
        } catch (err) {
          console.error('Processing error:', err);
          setProcessingState({
            open: false,
            type: 'idle',
            progress: 0,
            status: '',
            total: 0,
            current: 0,
          });
          notify('خطأ في معالجة الملف', 'error');
        } finally {
          event.target.value = '';
        }
      };

      reader.readAsArrayBuffer(file);
    } catch (error) {
      console.error('Import error:', error);
      setProcessingState({
        open: false,
        type: 'idle',
        progress: 0,
        status: '',
        total: 0,
        current: 0,
      });
      notify('حدث خطأ أثناء الاستيراد', 'error');
      event.target.value = '';
    }
  };

  const handleColumnToggle = useCallback((column) => {
    setColumnVisibility((prev) => ({
      ...prev,
      [column]: !prev[column],
    }));
  }, []);

  const handleRefresh = useCallback(() => {
    setLoading(true);
    loadProducts();
    setTimeout(() => {
      setLoading(false);
      notify('تم تحديث البيانات بنجاح');
    }, 500);
  }, [loadProducts]);

  const sortedData = useMemo(() => {
    return [...filteredData].sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];

      // معالجة خاصة للحقول المتداخلة
      if (sortBy === 'name') {
        aValue = a.name?.ar || a.name?.en || '';
        bValue = b.name?.ar || b.name?.en || '';
      } else if (sortBy === 'wholesale_price') {
        aValue = parseFloat(a.wholesale_price || a.wholesalePrice) || 0;
        bValue = parseFloat(b.wholesale_price || b.wholesalePrice) || 0;
      }

      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;

      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });
  }, [filteredData, sortBy, sortOrder]);

  const getStockStatus = useCallback((stock) => {
    const stockNum = parseFloat(stock) || 0;
    if (stockNum === 0) return { color: 'error', label: 'نفد من المخزون' };
    return { color: 'success', label: 'متوفر' };
  }, []);

  const getStatusColor = useCallback((status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'default';
      case 'draft':
        return 'warning';
      default:
        return 'default';
    }
  }, []);

  const getStatusLabel = useCallback((status) => {
    switch (status) {
      case 'active':
        return 'نشط';
      case 'inactive':
        return 'غير نشط';
      case 'draft':
        return 'مسودة';
      default:
        return status;
    }
  }, []);

  const getDensityProps = useCallback(() => {
    switch (density) {
      case 'compact':
        return { size: 'small' };
      case 'comfortable':
        return { size: 'medium' };
      default:
        return { size: 'small' };
    }
  }, [density]);

  // إحصائيات - تم نقلها للحصول عليها من API في loadStatistics

  // تجميع المنتجات حسب الحالة للـ Kanban
  const kanbanColumns = useMemo(() => {
    const columns = {
      active: {
        title: 'نشط',
        color: 'success',
        products: [],
      },
      inactive: {
        title: 'غير نشط',
        color: 'default',
        products: [],
      },
      draft: {
        title: 'مسودة',
        color: 'warning',
        products: [],
      },
      out_of_stock: {
        title: 'نفد من المخزون',
        color: 'error',
        products: [],
      },
    };

    filteredData.forEach((product) => {
      const stock = parseFloat(product.stock) || 0;
      if (stock === 0) {
        columns.out_of_stock.products.push(product);
      } else if (product.status === 'active') {
        columns.active.products.push(product);
      } else if (product.status === 'inactive') {
        columns.inactive.products.push(product);
      } else if (product.status === 'draft') {
        columns.draft.products.push(product);
      } else {
        columns.inactive.products.push(product);
      }
    });

    return columns;
  }, [filteredData]);

  // تحديث حالة المنتج عند السحب في Kanban
  const handleStatusChange = useCallback(
    async (productId, newStatus) => {
      try {
        setLoading(true);
        const product = products.find((p) => p.id === productId);
        if (!product) return;

        const response = await productsAPI.update(productId, {
          status: newStatus,
          ...product,
        });

        if (response.success) {
          notify('تم تحديث حالة المنتج بنجاح');
          loadProducts(); // إعادة تحميل المنتجات
          window.dispatchEvent(new Event('productsUpdated'));
        } else {
          throw new Error(response.message || 'حدث خطأ أثناء تحديث حالة المنتج');
        }
      } catch (error) {
        notify(error.message || 'حدث خطأ أثناء تحديث حالة المنتج', 'error');
      } finally {
        setLoading(false);
      }
    },
    [products, loadProducts],
  );

  return (
    <Box sx={{ p: 3 }}>
      {/* رأس الصفحة */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom color="primary.main">
          إدارة المنتجات ({stats.active} منتج نشط)
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          إدارة كتالوج المنتجات والمخزون بطريقة شاملة ومتطورة.
        </Typography>
        <Breadcrumbs>
          <Link color="inherit" href="/system">
            <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
            لوحة التحكم
          </Link>
          <Link color="inherit" href="/system/catalog">
            الكتالوج
          </Link>
          <Typography color="text.primary">المنتجات</Typography>
        </Breadcrumbs>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 3,
              textAlign: 'center',
              background:
                'linear-gradient(135deg, rgba(25, 118, 210, 0.1) 0%, rgba(25, 118, 210, 0.05) 100%)',
              border: '1px solid rgba(25, 118, 210, 0.2)',
              borderRadius: 3,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 25px rgba(25, 118, 210, 0.15)',
              },
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48, mr: 2 }}>
                  <InventoryIcon />
                </Avatar>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'primary.main', mb: 1 }}>
                {stats.total}
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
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
              background:
                'linear-gradient(135deg, rgba(76, 175, 80, 0.1) 0%, rgba(76, 175, 80, 0.05) 100%)',
              border: '1px solid rgba(76, 175, 80, 0.2)',
              borderRadius: 3,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 25px rgba(76, 175, 80, 0.15)',
              },
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'success.main', width: 48, height: 48, mr: 2 }}>
                  <TrendingUpIcon />
                </Avatar>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'success.main', mb: 1 }}>
                {stats.active}
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                المنتجات النشطة
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 3,
              textAlign: 'center',
              background:
                'linear-gradient(135deg, rgba(255, 152, 0, 0.1) 0%, rgba(255, 152, 0, 0.05) 100%)',
              border: '1px solid rgba(255, 152, 0, 0.2)',
              borderRadius: 3,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 25px rgba(255, 152, 0, 0.15)',
              },
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'warning.main', width: 48, height: 48, mr: 2 }}>
                  <TrendingDownIcon />
                </Avatar>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'warning.main', mb: 1 }}>
                {stats.lowStock}
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                مخزون منخفض
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card
            sx={{
              p: 3,
              textAlign: 'center',
              background:
                'linear-gradient(135deg, rgba(244, 67, 54, 0.1) 0%, rgba(244, 67, 54, 0.05) 100%)',
              border: '1px solid rgba(244, 67, 54, 0.2)',
              borderRadius: 3,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 25px rgba(244, 67, 54, 0.15)',
              },
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'error.main', width: 48, height: 48, mr: 2 }}>
                  <TrendingDownIcon />
                </Avatar>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'error.main', mb: 1 }}>
                {stats.outOfStock}
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                نفد من المخزون
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters & Search Toolbar */}
      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 3,
          backgroundColor: 'background.paper',
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Stack
          direction={{ xs: 'column', md: 'row' }}
          spacing={2}
          alignItems="center"
          justifyContent="space-between"
        >
          {/* Search Bar - Takes available space */}
          <Box sx={{ flex: 1, width: { xs: '100%', md: 'auto' } }}>
            <TextField
              fullWidth
              size="small"
              placeholder="بحث عن منتج..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                sx: { borderRadius: 2 },
              }}
            />
          </Box>

          {/* Filters Group */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            sx={{ width: { xs: '100%', md: 'auto' } }}
          >
            <FormControl size="small" sx={{ minWidth: 160 }}>
              <InputLabel>ترتيب حسب</InputLabel>
              <Select
                value={`${sortBy}-${sortOrder}`}
                label="ترتيب حسب"
                onChange={(e) => {
                  const [newSortBy, newSortOrder] = e.target.value.split('-');
                  setSortBy(newSortBy);
                  setSortOrder(newSortOrder);
                }}
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="name-asc">أبجدي (أ - ي)</MenuItem>
                <MenuItem value="name-desc">أبجدي (ي - أ)</MenuItem>
                <MenuItem value="created_at-desc">من الأحدث للأقدم</MenuItem>
                <MenuItem value="created_at-asc">من الأقدم للأحدث</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>الحالة</InputLabel>
              <Select
                value={statusFilter}
                label="الحالة"
                onChange={(e) => setStatusFilter(e.target.value)}
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="all">الكل</MenuItem>
                <MenuItem value="active">نشط</MenuItem>
                <MenuItem value="inactive">غير نشط</MenuItem>
                <MenuItem value="draft">مسودة</MenuItem>
                <MenuItem value="out_of_stock">نفد المخزون</MenuItem>
              </Select>
            </FormControl>

            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>الفئة</InputLabel>
              <Select
                value={categoryFilter}
                label="الفئة"
                onChange={(e) => setCategoryFilter(e.target.value)}
                sx={{ borderRadius: 2 }}
              >
                <MenuItem value="all">الكل</MenuItem>
                {categories.map((cat) => (
                  <MenuItem key={cat} value={cat}>
                    {cat}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>

          {/* Action Icons */}
          <Stack direction="row" spacing={1}>
            <Tooltip title="إعادة تعيين الفلاتر">
              <IconButton
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                  setCategoryFilter('all');
                  setSortBy('name');
                  setSortOrder('asc');
                }}
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 2,
                  color: 'text.secondary',
                  '&:hover': {
                    backgroundColor: 'action.hover',
                    color: 'error.main',
                    borderColor: 'error.light',
                  },
                }}
              >
                <FilterIcon fontSize="small" />
              </IconButton>
            </Tooltip>

            <Tooltip title="تحديث البيانات">
              <IconButton
                onClick={handleRefresh}
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 2,
                  color: 'primary.main',
                  '&:hover': {
                    backgroundColor: 'primary.lighter',
                    borderColor: 'primary.main',
                  },
                }}
              >
                <RefreshIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                px: 2,
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 2,
                bgcolor: 'background.default',
              }}
            >
              <Typography variant="body2" color="text.secondary" fontWeight="700">
                {filteredData.length}
              </Typography>
            </Box>
          </Stack>
        </Stack>
      </Paper>

      {/* Content */}
      <Paper>
        <Toolbar>
          <Typography variant="h6" sx={{ flex: 1 }}>
            قائمة المنتجات
          </Typography>
          {selectedItems.length > 0 && (
            <Box sx={{ mr: 2 }}>
              <Button size="small" onClick={() => handleBulkAction('activate')} sx={{ mr: 1 }}>
                تفعيل ({selectedItems.length})
              </Button>
              <Button size="small" color="error" onClick={() => handleBulkAction('delete')}>
                حذف ({selectedItems.length})
              </Button>
            </Box>
          )}
          {/* View Mode Toggle */}
          <Box
            sx={{
              display: 'flex',
              gap: 1,
              mr: 2,
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 1,
              p: 0.5,
            }}
          >
            <Tooltip title="عرض الجدول">
              <IconButton
                size="small"
                onClick={() => setViewMode('table')}
                color={viewMode === 'table' ? 'primary' : 'default'}
                sx={{
                  bgcolor: viewMode === 'table' ? 'primary.light' : 'transparent',
                  '&:hover': {
                    bgcolor: viewMode === 'table' ? 'primary.light' : 'action.hover',
                  },
                }}
              >
                <TableChartIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="عرض Kanban">
              <IconButton
                size="small"
                onClick={() => setViewMode('kanban')}
                color={viewMode === 'kanban' ? 'primary' : 'default'}
                sx={{
                  bgcolor: viewMode === 'kanban' ? 'primary.light' : 'transparent',
                  '&:hover': {
                    bgcolor: viewMode === 'kanban' ? 'primary.light' : 'action.hover',
                  },
                }}
              >
                <ViewModuleIcon />
              </IconButton>
            </Tooltip>
          </Box>
          {viewMode === 'table' && (
            <>
              <Tooltip title="رؤية الأعمدة">
                <IconButton onClick={(e) => setAnchorEl(e.currentTarget)} sx={{ mr: 1 }}>
                  <ViewColumnIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="الكثافة">
                <IconButton
                  onClick={() =>
                    handleDensityChange(density === 'compact' ? 'comfortable' : 'compact')
                  }
                  sx={{ mr: 1 }}
                >
                  {density === 'compact' ? <DensityMediumIcon /> : <DensitySmallIcon />}
                </IconButton>
              </Tooltip>
            </>
          )}
          <Tooltip title="تصدير Excel">
            <IconButton onClick={handleExport} sx={{ mr: 1 }}>
              <DownloadIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="استيراد Excel">
            <IconButton onClick={handleImportClick} sx={{ mr: 1 }}>
              <UploadIcon />
            </IconButton>
          </Tooltip>
          {/* Hidden File Input */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            style={{ display: 'none' }}
            accept=".xlsx, .xls"
          />
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              navigate('/system/catalog/products/create');
            }}
          >
            إضافة منتج
          </Button>
        </Toolbar>

        {loading ? (
          <Box sx={{ p: 2 }}>
            <LinearProgress />
            {[...Array(3)].map((_, index) => (
              <Skeleton key={index} height={60} sx={{ mb: 1 }} />
            ))}
          </Box>
        ) : error ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Alert severity="error">{error}</Alert>
          </Box>
        ) : sortedData.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Alert severity="info">
              {products.length === 0
                ? 'لم يتم العثور على منتجات. أضف أول منتج.'
                : 'لم يتم العثور على منتجات تطابق معايير البحث.'}
            </Alert>
          </Box>
        ) : viewMode === 'kanban' ? (
          // Kanban Board View - Grid Layout
          <Box sx={{ p: 3, minHeight: 'calc(100vh - 400px)' }}>
            {sortedData.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 8 }}>
                <InventoryIcon
                  sx={{ fontSize: 80, mb: 2, opacity: 0.3, color: 'text.secondary' }}
                />
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  لا توجد منتجات
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {products.length === 0
                    ? 'أضف أول منتج للبدء'
                    : 'لم يتم العثور على منتجات تطابق معايير البحث'}
                </Typography>
              </Box>
            ) : (
              <Grid container spacing={3}>
                {sortedData.map((product) => {
                  const productName = product.name?.ar || product.name?.en || 'بدون اسم';
                  const productImage =
                    product.main_image || product.mainImage || product.images?.[0];
                  const stock = parseFloat(product.stock) || 0;
                  const stockStatus = getStockStatus(stock);
                  const statusColor = getStatusColor(product.status);
                  return (
                    <Grid
                      key={product.id}
                      id={`product-row-${product.id}`}
                      size={{ xs: 12, sm: 6, md: 4, lg: 3 }}
                    >
                      <Card
                        sx={{
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          position: 'relative',
                          overflow: 'visible',
                          borderRadius: 4,
                          border: 'none',
                          boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
                          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                          bgcolor: 'background.paper',
                          '&:hover': {
                            transform: 'translateY(-8px)',
                            boxShadow: '0 12px 30px rgba(0,0,0,0.15)',
                            '& .product-actions-overlay': {
                              opacity: 1,
                              transform: 'translateY(0)',
                            },
                          },
                        }}
                      >
                        {/* Status Chip */}
                        <Chip
                          label={getStatusLabel(product.status)}
                          size="small"
                          color={getStatusColor(product.status)}
                          sx={{
                            position: 'absolute',
                            top: 12,
                            right: 12,
                            zIndex: 2,
                            fontWeight: 700,
                            borderRadius: 2,
                            boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                            backdropFilter: 'blur(4px)',
                          }}
                        />

                        {/* Image Area */}
                        <Box
                          onClick={() => handleView(product)}
                          sx={{
                            position: 'relative',
                            pt: '100%', // 1:1 Aspect Ratio
                            cursor: 'pointer',
                            overflow: 'hidden',
                            borderTopLeftRadius: 16,
                            borderTopRightRadius: 16,
                            bgcolor: 'action.hover',
                          }}
                        >
                          {productImage ? (
                            <Box
                              component="img"
                              src={productImage}
                              alt={productName}
                              sx={{
                                position: 'absolute',
                                top: 0,
                                left: 0,
                                width: '100%',
                                height: '100%',
                                objectFit: 'cover',
                                transition: 'transform 0.5s ease',
                                '&:hover': { transform: 'scale(1.1)' },
                              }}
                            />
                          ) : (
                            <Box
                              sx={{
                                position: 'absolute',
                                inset: 0,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                color: 'text.disabled',
                              }}
                            >
                              <InventoryIcon sx={{ fontSize: 64, opacity: 0.5 }} />
                            </Box>
                          )}

                          {/* Quick Actions Overlay */}
                          <Stack
                            className="product-actions-overlay"
                            direction="row"
                            spacing={1}
                            justifyContent="center"
                            alignItems="center"
                            sx={{
                              position: 'absolute',
                              bottom: 12,
                              left: 0,
                              right: 0,
                              opacity: 0,
                              transform: 'translateY(10px)',
                              transition: 'all 0.3s ease',
                              zIndex: 3,
                            }}
                          >
                            <Tooltip title="تعديل">
                              <IconButton
                                size="small"
                                sx={{
                                  bgcolor: 'background.paper',
                                  boxShadow: 2,
                                  '&:hover': { bgcolor: 'primary.main', color: 'white' },
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleEdit(product);
                                }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="عرض">
                              <IconButton
                                size="small"
                                sx={{
                                  bgcolor: 'background.paper',
                                  boxShadow: 2,
                                  '&:hover': { bgcolor: 'info.main', color: 'white' },
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleView(product);
                                }}
                              >
                                <ViewIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="حذف">
                              <IconButton
                                size="small"
                                sx={{
                                  bgcolor: 'background.paper',
                                  boxShadow: 2,
                                  color: 'error.main',
                                  '&:hover': { bgcolor: 'error.main', color: 'white' },
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDelete(product);
                                }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Stack>
                        </Box>

                        {/* Content */}
                        <CardContent
                          sx={{ p: 2.5, flexGrow: 1, display: 'flex', flexDirection: 'column' }}
                        >
                          <Typography
                            variant="body1"
                            fontWeight={700}
                            title={productName}
                            sx={{
                              mb: 1,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {productName}
                          </Typography>

                          <Stack
                            direction="row"
                            alignItems="center"
                            justifyContent="space-between"
                            mb={1.5}
                          >
                            <Typography variant="h6" color="primary.main" fontWeight={800}>
                              {parseFloat(product.storeCostPrice || 0).toLocaleString()} ر.س
                            </Typography>
                            {product.mainCategory && (
                              <Chip
                                label={product.mainCategory}
                                size="small"
                                sx={{ height: 20, fontSize: '0.65rem', borderRadius: 1 }}
                              />
                            )}
                          </Stack>

                          <Divider sx={{ my: 1, opacity: 0.5 }} />

                          <Stack
                            direction="row"
                            alignItems="center"
                            justifyContent="space-between"
                            sx={{ mt: 'auto' }}
                          >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <Box
                                sx={{
                                  width: 8,
                                  height: 8,
                                  borderRadius: '50%',
                                  bgcolor: stockStatus.color + '.main',
                                }}
                              />
                              <Typography variant="caption" color="text.secondary" fontWeight={600}>
                                {stockStatus.label} ({stock})
                              </Typography>
                            </Box>
                            <Typography
                              variant="caption"
                              color="text.disabled"
                              fontFamily="monospace"
                            >
                              {product.sku || 'No SKU'}
                            </Typography>
                          </Stack>
                        </CardContent>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>
            )}
            {/* Pagination for Kanban */}
            {sortedData.length > 0 && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  p: 2,
                  flexWrap: 'wrap',
                  gap: 2,
                }}
              >
                {/* Rows per page selector */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    عدد المنتجات في الصفحة:
                  </Typography>
                  <Select
                    value={rowsPerPage}
                    onChange={handleChangeRowsPerPage}
                    size="small"
                    sx={{ minWidth: 80 }}
                  >
                    <MenuItem value={12}>12</MenuItem>
                    <MenuItem value={24}>24</MenuItem>
                    <MenuItem value={48}>48</MenuItem>
                    <MenuItem value={96}>96</MenuItem>
                  </Select>
                  <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                    {`${page * rowsPerPage + 1}-${Math.min(
                      (page + 1) * rowsPerPage,
                      totalProducts,
                    )} من ${totalProducts}`}
                  </Typography>
                </Box>

                {/* Page numbers */}
                <Pagination
                  count={Math.ceil(totalProducts / rowsPerPage)}
                  page={page + 1}
                  onChange={(e, value) => handleChangePage(e, value - 1)}
                  color="primary"
                  showFirstButton
                  showLastButton
                  siblingCount={1}
                  boundaryCount={1}
                />
              </Box>
            )}
          </Box>
        ) : (
          // Table View
          <>
            <Table {...getDensityProps()}>
              <TableHead>
                <TableRow>
                  <TableCell padding="checkbox">
                    <Checkbox
                      checked={selectedItems.length === sortedData.length && sortedData.length > 0}
                      indeterminate={
                        selectedItems.length > 0 && selectedItems.length < sortedData.length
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
                      المنتج
                    </TableSortLabel>
                  </TableCell>
                  {columnVisibility.sku && (
                    <TableCell>
                      <TableSortLabel
                        active={sortBy === 'sku'}
                        direction={sortBy === 'sku' ? sortOrder : 'asc'}
                        onClick={() => handleSort('sku')}
                      >
                        رمز المنتج
                      </TableSortLabel>
                    </TableCell>
                  )}
                  {columnVisibility.barcode && (
                    <TableCell>
                      <TableSortLabel
                        active={sortBy === 'barcode'}
                        direction={sortBy === 'barcode' ? sortOrder : 'asc'}
                        onClick={() => handleSort('barcode')}
                      >
                        الباركود
                      </TableSortLabel>
                    </TableCell>
                  )}
                  {columnVisibility.category && (
                    <TableCell>
                      <TableSortLabel
                        active={sortBy === 'main_category'}
                        direction={sortBy === 'main_category' ? sortOrder : 'asc'}
                        onClick={() => handleSort('main_category')}
                      >
                        الفئة
                      </TableSortLabel>
                    </TableCell>
                  )}
                  {columnVisibility.subCategory && (
                    <TableCell>
                      <TableSortLabel
                        active={sortBy === 'sub_category'}
                        direction={sortBy === 'sub_category' ? sortOrder : 'asc'}
                        onClick={() => handleSort('sub_category')}
                      >
                        الفئة الفرعية
                      </TableSortLabel>
                    </TableCell>
                  )}
                  {columnVisibility.brand && (
                    <TableCell>
                      <TableSortLabel
                        active={sortBy === 'brand'}
                        direction={sortBy === 'brand' ? sortOrder : 'asc'}
                        onClick={() => handleSort('brand')}
                      >
                        العلامة التجارية
                      </TableSortLabel>
                    </TableCell>
                  )}
                  {columnVisibility.price && (
                    <TableCell>
                      <TableSortLabel
                        active={sortBy === 'store_cost_price'}
                        direction={sortBy === 'store_cost_price' ? sortOrder : 'asc'}
                        onClick={() => handleSort('store_cost_price')}
                      >
                        السعر
                      </TableSortLabel>
                    </TableCell>
                  )}
                  {columnVisibility.stock && (
                    <TableCell>
                      <TableSortLabel
                        active={sortBy === 'stock'}
                        direction={sortBy === 'stock' ? sortOrder : 'asc'}
                        onClick={() => handleSort('stock')}
                      >
                        المخزون
                      </TableSortLabel>
                    </TableCell>
                  )}
                  {columnVisibility.status && (
                    <TableCell>
                      <TableSortLabel
                        active={sortBy === 'status'}
                        direction={sortBy === 'status' ? sortOrder : 'asc'}
                        onClick={() => handleSort('status')}
                      >
                        الحالة
                      </TableSortLabel>
                    </TableCell>
                  )}
                  {columnVisibility.updatedAt && (
                    <TableCell>
                      <TableSortLabel
                        active={sortBy === 'updatedAt'}
                        direction={sortBy === 'updatedAt' ? sortOrder : 'asc'}
                        onClick={() => handleSort('updatedAt')}
                      >
                        آخر تعديل
                      </TableSortLabel>
                    </TableCell>
                  )}
                  <TableCell align="right">الإجراءات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sortedData.map((item) => {
                  const stockValue = parseInt(item.stock) || 0;
                  const stockStatus = getStockStatus(stockValue);
                  const productName = item.name?.ar || item.name?.en || 'بدون اسم';
                  const productImage = item.main_image || item.mainImage || item.images?.[0] || '';
                  return (
                    <TableRow key={item.id} hover>
                      <TableCell padding="checkbox">
                        <Checkbox
                          checked={selectedItems.includes(item.id)}
                          onChange={() => handleSelectItem(item.id)}
                        />
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Avatar
                            src={productImage}
                            sx={{ width: 40, height: 40, mr: 2 }}
                            variant="rounded"
                          >
                            <InventoryIcon />
                          </Avatar>
                          <Box>
                            <Typography variant="subtitle2">{productName}</Typography>
                            {item.shortDescription?.ar && (
                              <Typography variant="body2" color="text.secondary">
                                {item.shortDescription.ar.substring(0, 50)}...
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      </TableCell>
                      {columnVisibility.sku && (
                        <TableCell>
                          <Typography variant="body2" fontFamily="monospace">
                            {item.sku || '-'}
                          </Typography>
                        </TableCell>
                      )}
                      {columnVisibility.barcode && (
                        <TableCell>
                          <Typography variant="body2" fontFamily="monospace">
                            {item.barcode || '-'}
                          </Typography>
                        </TableCell>
                      )}
                      {columnVisibility.category && (
                        <TableCell>
                          <Chip
                            label={
                              item.main_category?.name ||
                              item.mainCategory?.name ||
                              (typeof item.main_category === 'string'
                                ? item.main_category
                                : null) ||
                              (typeof item.mainCategory === 'string' ? item.mainCategory : '-')
                            }
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                      )}
                      {columnVisibility.subCategory && (
                        <TableCell>
                          <Chip
                            label={
                              item.sub_category?.name ||
                              item.subCategory?.name ||
                              (typeof item.sub_category === 'string' ? item.sub_category : null) ||
                              (typeof item.subCategory === 'string' ? item.subCategory : '-')
                            }
                            size="small"
                            variant="outlined"
                            color="secondary"
                          />
                        </TableCell>
                      )}
                      {columnVisibility.brand && (
                        <TableCell>
                          <Typography variant="body2">
                            {item.brand?.name ||
                              (typeof item.brand === 'string' ? item.brand : '-')}
                          </Typography>
                        </TableCell>
                      )}
                      {columnVisibility.price && (
                        <TableCell>
                          <Typography variant="subtitle2" fontWeight="bold">
                            {item.store_cost_price || item.storeCostPrice
                              ? `${parseFloat(
                                  item.store_cost_price || item.storeCostPrice,
                                ).toLocaleString('en-US', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })} ر.س`
                              : '-'}
                          </Typography>
                        </TableCell>
                      )}
                      {columnVisibility.stock && (
                        <TableCell>
                          <Box sx={{ minWidth: 100 }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                              <Typography variant="body2" sx={{ mr: 1 }}>
                                {(item.stock || 0).toLocaleString('en-US')}
                              </Typography>
                              <LinearProgress
                                variant="determinate"
                                value={Math.min(((parseFloat(item.stock) || 0) / 100) * 100, 100)}
                                sx={{ flexGrow: 1 }}
                                color={stockStatus.color}
                              />
                            </Box>
                            <Typography variant="caption" color="text.secondary">
                              {stockStatus.label}
                            </Typography>
                          </Box>
                        </TableCell>
                      )}
                      {columnVisibility.status && (
                        <TableCell>
                          <Chip
                            label={getStatusLabel(item.status)}
                            size="small"
                            color={getStatusColor(item.status)}
                          />
                        </TableCell>
                      )}
                      {columnVisibility.updatedAt && (
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {item.updatedAt
                              ? new Date(item.updatedAt).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: '2-digit',
                                  day: '2-digit',
                                })
                              : '-'}
                          </Typography>
                        </TableCell>
                      )}
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <Tooltip title="عرض التفاصيل" arrow>
                            <IconButton
                              size="small"
                              onClick={(e) => handleView(item, e)}
                              aria-label="عرض تفاصيل المنتج"
                            >
                              <ViewIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="تعديل المنتج" arrow>
                            <IconButton
                              size="small"
                              onClick={() => handleEdit(item)}
                              aria-label="تعديل المنتج"
                            >
                              <EditIcon />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="حذف المنتج" arrow>
                            <IconButton
                              size="small"
                              color="error"
                              onClick={() => handleDelete(item)}
                              aria-label="حذف المنتج"
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>

            {/* Pagination with page numbers */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                p: 2,
                flexWrap: 'wrap',
                gap: 2,
              }}
            >
              {/* Rows per page selector */}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="body2" color="text.secondary">
                  عدد الصفوف في الصفحة:
                </Typography>
                <Select
                  value={rowsPerPage}
                  onChange={handleChangeRowsPerPage}
                  size="small"
                  sx={{ minWidth: 80 }}
                >
                  <MenuItem value={5}>5</MenuItem>
                  <MenuItem value={10}>10</MenuItem>
                  <MenuItem value={12}>12</MenuItem>
                  <MenuItem value={25}>25</MenuItem>
                  <MenuItem value={50}>50</MenuItem>
                </Select>
                <Typography variant="body2" color="text.secondary" sx={{ ml: 2 }}>
                  {`${page * rowsPerPage + 1}-${Math.min(
                    (page + 1) * rowsPerPage,
                    totalProducts,
                  )} من ${totalProducts}`}
                </Typography>
              </Box>

              {/* Page numbers */}
              <Pagination
                count={Math.ceil(totalProducts / rowsPerPage)}
                page={page + 1}
                onChange={(e, value) => handleChangePage(e, value - 1)}
                color="primary"
                showFirstButton
                showLastButton
                siblingCount={1}
                boundaryCount={1}
              />
            </Box>
          </>
        )}
      </Paper>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        disableEnforceFocus={false}
        disableAutoFocus={false}
        disableScrollLock={false}
        disablePortal={false}
        aria-labelledby="delete-dialog-title"
        aria-describedby="delete-dialog-description"
      >
        <DialogTitle id="delete-dialog-title">حذف المنتج</DialogTitle>
        <DialogContent>
          <Typography variant="body2" id="delete-dialog-description" sx={{ mb: 2 }}>
            هل أنت متأكد من حذف هذا المنتج؟
          </Typography>
          {selectedProduct && (
            <Box sx={{ p: 2, borderRadius: 1 }}>
              <Typography variant="subtitle2">
                {selectedProduct.name?.ar || selectedProduct.name?.en || 'بدون اسم'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                SKU: {selectedProduct.sku || '-'} | السعر:{' '}
                {selectedProduct.storeCostPrice
                  ? `${parseFloat(selectedProduct.storeCostPrice).toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })} ر.س`
                  : '-'}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>إلغاء</Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDeleteConfirm}
            disabled={loading}
          >
            {loading ? 'جاري الحذف...' : 'حذف'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Product Details Dialog */}
      <Dialog
        open={viewDrawer}
        onClose={(event, reason) => {
          // إزالة focus من أي عنصر نشط قبل إغلاق Dialog
          if (document.activeElement && document.activeElement.blur) {
            document.activeElement.blur();
          }
          // إزالة aria-hidden من root إذا كان موجوداً
          const root = document.getElementById('root');
          if (root && root.hasAttribute('aria-hidden')) {
            root.removeAttribute('aria-hidden');
          }
          handleCloseViewDialog();
        }}
        maxWidth="md"
        fullWidth
        disableEnforceFocus={true}
        disableAutoFocus={true}
        disableRestoreFocus={true}
        disableScrollLock={false}
        disablePortal={false}
        aria-labelledby="product-details-dialog-title"
        TransitionProps={{
          onEntered: () => {
            // إزالة aria-hidden من root عند فتح Dialog
            const root = document.getElementById('root');
            if (root && root.hasAttribute('aria-hidden')) {
              root.removeAttribute('aria-hidden');
            }
          },
          onExited: () => {
            // إزالة aria-hidden من root بعد إغلاق Dialog
            const root = document.getElementById('root');
            if (root && root.hasAttribute('aria-hidden')) {
              root.removeAttribute('aria-hidden');
            }
            // إعادة التركيز على body
            if (document.body) {
              document.body.focus();
            }
          },
        }}
        PaperProps={{
          sx: {
            borderRadius: 3,
            maxHeight: '90vh',
          },
        }}
      >
        {selectedProduct && (
          <>
            <DialogTitle
              sx={{
                p: 0,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Header with Image Background */}
              <Box
                sx={{
                  position: 'relative',
                  height: 200,
                  bgcolor: 'primary.main',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                {selectedProduct.main_image ||
                selectedProduct.mainImage ||
                selectedProduct.images?.[0] ? (
                  <Box
                    component="img"
                    src={
                      selectedProduct.main_image ||
                      selectedProduct.mainImage ||
                      selectedProduct.images?.[0]
                    }
                    alt={selectedProduct.name?.ar || selectedProduct.name?.en}
                    sx={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      opacity: 0.3,
                    }}
                  />
                ) : (
                  <InventoryIcon sx={{ fontSize: 100, color: 'white', opacity: 0.3 }} />
                )}
                {/* Gradient Overlay */}
                <Box
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background:
                      'linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.6) 100%)',
                  }}
                />
                {/* Close Button */}
                <IconButton
                  onClick={(e) => {
                    // إزالة focus قبل إغلاق Dialog
                    if (document.activeElement && document.activeElement.blur) {
                      document.activeElement.blur();
                    }
                    // إزالة aria-hidden من root إذا كان موجوداً
                    const root = document.getElementById('root');
                    if (root && root.hasAttribute('aria-hidden')) {
                      root.removeAttribute('aria-hidden');
                    }
                    handleCloseViewDialog();
                  }}
                  onMouseDown={(e) => {
                    // منع التركيز على الزر قبل إغلاق Dialog
                    e.preventDefault();
                    // إزالة focus فوراً
                    if (e.currentTarget && e.currentTarget.blur) {
                      e.currentTarget.blur();
                    }
                  }}
                  aria-label="إغلاق"
                  sx={{
                    position: 'absolute',
                    top: 16,
                    left: 16,
                    bgcolor: 'rgba(255,255,255,0.2)',
                    backdropFilter: 'blur(10px)',
                    '&:hover': {
                      bgcolor: 'rgba(255,255,255,0.3)',
                    },
                    '&:focus': {
                      outline: 'none',
                    },
                  }}
                >
                  <CloseIcon />
                </IconButton>
                {/* Product Info Overlay */}
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    p: 3,
                  }}
                >
                  <Typography
                    variant="h4"
                    id="product-details-dialog-title"
                    sx={{ fontWeight: 700, mb: 1 }}
                  >
                    {selectedProduct.name?.ar || selectedProduct.name?.en || 'بدون اسم'}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
                    <Chip
                      label={getStatusLabel(selectedProduct.status)}
                      size="small"
                      color={getStatusColor(selectedProduct.status)}
                      sx={{
                        bgcolor: (theme) =>
                          theme.palette.mode === 'dark'
                            ? 'rgba(0,0,0,0.6)'
                            : 'rgba(255,255,255,0.9)',
                        fontWeight: 600,
                        color: (theme) =>
                          theme.palette.mode === 'dark' ? 'common.white' : 'common.black',
                      }}
                    />
                    <Typography variant="body2" sx={{ opacity: 0.9 }}>
                      SKU: {selectedProduct.sku || '-'}
                    </Typography>
                    {selectedProduct.storeCostPrice && (
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {parseFloat(selectedProduct.storeCostPrice).toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}{' '}
                        ر.س
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Box>
            </DialogTitle>

            <DialogContent sx={{ p: 0 }}>
              <Box sx={{ p: 3 }}>
                {/* Action Buttons */}
                <Stack direction="row" spacing={2} sx={{ mb: 3, justifyContent: 'flex-end' }}>
                  <Button
                    variant="contained"
                    color="primary"
                    startIcon={<EditIcon />}
                    onClick={() => {
                      // إزالة focus من أي عنصر نشط قبل إغلاق Dialog
                      if (document.activeElement && document.activeElement.blur) {
                        document.activeElement.blur();
                      }
                      // إزالة aria-hidden من root إذا كان موجوداً
                      const root = document.getElementById('root');
                      if (root && root.hasAttribute('aria-hidden')) {
                        root.removeAttribute('aria-hidden');
                      }
                      handleCloseViewDialog();
                      setTimeout(() => {
                        handleEdit(selectedProduct);
                      }, 200);
                    }}
                  >
                    تعديل المنتج
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<ViewIcon />}
                    onClick={() => {
                      // يمكن إضافة وظيفة عرض في المتجر
                    }}
                  >
                    عرض في المتجر
                  </Button>
                </Stack>

                {/* Main Image */}
                {(selectedProduct.main_image ||
                  selectedProduct.mainImage ||
                  selectedProduct.images?.[0]) && (
                  <Box
                    sx={{
                      mb: 3,
                      borderRadius: 2,
                      overflow: 'hidden',
                      border: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <Box
                      component="img"
                      src={
                        selectedProduct.main_image ||
                        selectedProduct.mainImage ||
                        selectedProduct.images?.[0]
                      }
                      alt={selectedProduct.name?.ar || selectedProduct.name?.en}
                      sx={{
                        width: '100%',
                        maxHeight: 400,
                        objectFit: 'contain',
                        bgcolor: (theme) =>
                          theme.palette.mode === 'dark' ? 'grey.800' : 'grey.100',
                      }}
                    />
                  </Box>
                )}

                {/* Product Information Grid */}
                <Grid container spacing={3}>
                  {/* Basic Information */}
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Card variant="outlined" sx={{ p: 2, height: '100%' }}>
                      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
                        المعلومات الأساسية
                      </Typography>
                      <Stack spacing={2}>
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            الاسم (عربي)
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {selectedProduct.name?.ar || '-'}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            الاسم (إنجليزي)
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {selectedProduct.name?.en || '-'}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            رمز المنتج (SKU)
                          </Typography>
                          <Typography
                            variant="body1"
                            fontFamily="monospace"
                            sx={{ fontWeight: 500 }}
                          >
                            {selectedProduct.sku || '-'}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            الباركود
                          </Typography>
                          <Typography
                            variant="body1"
                            fontFamily="monospace"
                            sx={{ fontWeight: 500 }}
                          >
                            {selectedProduct.barcode || '-'}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            الموديل
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {selectedProduct.model || '-'}
                          </Typography>
                        </Box>
                      </Stack>
                    </Card>
                  </Grid>

                  {/* Category & Brand */}
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Card variant="outlined" sx={{ p: 2, height: '100%' }}>
                      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
                        التصنيف والعلامة التجارية
                      </Typography>
                      <Stack spacing={2}>
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            نوع المتجر
                          </Typography>
                          {selectedProduct.storeType ? (
                            <Chip
                              label={
                                selectedProduct.storeType?.name ||
                                (typeof selectedProduct.storeType === 'string'
                                  ? selectedProduct.storeType
                                  : '-')
                              }
                              size="small"
                              sx={{ mt: 0.5 }}
                            />
                          ) : (
                            <Typography variant="body1">-</Typography>
                          )}
                        </Box>
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            الفئة الرئيسية
                          </Typography>
                          {selectedProduct.mainCategory ? (
                            <Chip
                              label={
                                selectedProduct.mainCategory?.name ||
                                (typeof selectedProduct.mainCategory === 'string'
                                  ? selectedProduct.mainCategory
                                  : '-')
                              }
                              size="small"
                              color="primary"
                              sx={{ mt: 0.5 }}
                            />
                          ) : (
                            <Typography variant="body1">-</Typography>
                          )}
                        </Box>
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            الفئة الفرعية
                          </Typography>
                          {selectedProduct.subCategory ? (
                            <Chip
                              label={
                                selectedProduct.subCategory?.name ||
                                (typeof selectedProduct.subCategory === 'string'
                                  ? selectedProduct.subCategory
                                  : '-')
                              }
                              size="small"
                              color="secondary"
                              sx={{ mt: 0.5 }}
                            />
                          ) : (
                            <Typography variant="body1">-</Typography>
                          )}
                        </Box>
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            العلامة التجارية
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {selectedProduct.brand?.name ||
                              (typeof selectedProduct.brand === 'string'
                                ? selectedProduct.brand
                                : '-')}
                          </Typography>
                        </Box>
                      </Stack>
                    </Card>
                  </Grid>

                  {/* Pricing Information */}
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Card variant="outlined" sx={{ p: 2, height: '100%' }}>
                      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
                        معلومات التسعير
                      </Typography>
                      <Stack spacing={2}>
                        {authAPI.canSeeCost() && (
                          <Box>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              display="block"
                              gutterBottom
                            >
                              سعر التكلفة
                            </Typography>
                            <Typography variant="h6" color="text.primary" sx={{ fontWeight: 700 }}>
                              {selectedProduct.cost
                                ? `${parseFloat(selectedProduct.cost).toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  })} ر.س`
                                : '-'}
                            </Typography>
                          </Box>
                        )}
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            سعر الجملة
                          </Typography>
                          <Typography variant="h6" color="text.primary" sx={{ fontWeight: 700 }}>
                            {selectedProduct.wholesalePrice || selectedProduct.wholesale_price
                              ? `${parseFloat(
                                  selectedProduct.wholesalePrice || selectedProduct.wholesale_price,
                                ).toLocaleString('en-US', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })} ر.س`
                              : '-'}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            سعر المتجر الرئيسي
                          </Typography>
                          <Typography variant="h5" color="primary.main" sx={{ fontWeight: 800 }}>
                            {selectedProduct.storeCostPrice || selectedProduct.store_cost_price
                              ? `${parseFloat(
                                  selectedProduct.storeCostPrice ||
                                    selectedProduct.store_cost_price,
                                ).toLocaleString('en-US', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })} ر.س`
                              : '-'}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            سعر المتجر الفرعي
                          </Typography>
                          <Typography variant="h6" color="text.primary" sx={{ fontWeight: 700 }}>
                            {selectedProduct.branchPrice || selectedProduct.branch_price
                              ? `${parseFloat(
                                  selectedProduct.branchPrice || selectedProduct.branch_price,
                                ).toLocaleString('en-US', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })} ر.س`
                              : '-'}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            سعر المقارنة
                          </Typography>
                          <Typography
                            variant="body1"
                            sx={{
                              fontWeight: 500,
                              textDecoration: 'line-through',
                              color: 'text.secondary',
                            }}
                          >
                            {selectedProduct.comparePrice
                              ? `${parseFloat(selectedProduct.comparePrice).toLocaleString(
                                  'en-US',
                                  {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  },
                                )} ر.س`
                              : '-'}
                          </Typography>
                        </Box>
                      </Stack>
                    </Card>
                  </Grid>

                  {/* Inventory Information */}
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Card variant="outlined" sx={{ p: 2, height: '100%' }}>
                      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
                        معلومات المخزون
                      </Typography>
                      <Stack spacing={2}>
                        <Box>
                          <Box
                            sx={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              mb: 1,
                            }}
                          >
                            <Typography variant="caption" color="text.secondary">
                              المخزون الحالي
                            </Typography>
                            <Chip
                              label={getStockStatus(selectedProduct.stock).label}
                              size="small"
                              color={getStockStatus(selectedProduct.stock).color}
                            />
                          </Box>
                          <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                            {(selectedProduct.stock || 0).toLocaleString('en-US')}
                          </Typography>
                          <LinearProgress
                            variant="determinate"
                            value={Math.min(
                              ((parseFloat(selectedProduct.stock) || 0) / 100) * 100,
                              100,
                            )}
                            color={getStockStatus(selectedProduct.stock).color}
                            sx={{ height: 8, borderRadius: 1 }}
                          />
                        </Box>
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            الحد الأدنى للمخزون
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {selectedProduct.minStock
                              ? parseFloat(selectedProduct.minStock).toLocaleString('en-US')
                              : '-'}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            الحد الأقصى للمخزون
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {selectedProduct.maxStock
                              ? parseFloat(selectedProduct.maxStock).toLocaleString('en-US')
                              : '-'}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            مخزون المتجر الرئيسي
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {selectedProduct.mainStoreStock
                              ? parseFloat(selectedProduct.mainStoreStock).toLocaleString('en-US')
                              : '-'}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            مخزون الموردين
                          </Typography>
                          <Typography variant="body1" sx={{ fontWeight: 500 }}>
                            {selectedProduct.suppliersStock
                              ? parseFloat(selectedProduct.suppliersStock).toLocaleString('en-US')
                              : '-'}
                          </Typography>
                        </Box>
                      </Stack>
                    </Card>
                  </Grid>

                  {/* Description */}
                  {(selectedProduct.description?.ar || selectedProduct.shortDescription?.ar) && (
                    <Grid size={{ xs: 12 }}>
                      <Card variant="outlined" sx={{ p: 2 }}>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
                          الوصف
                        </Typography>
                        {selectedProduct.shortDescription?.ar && (
                          <Box sx={{ mb: 2 }}>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              display="block"
                              gutterBottom
                            >
                              الوصف المختصر
                            </Typography>
                            <Typography variant="body1">
                              {selectedProduct.shortDescription.ar}
                            </Typography>
                          </Box>
                        )}
                        {selectedProduct.description?.ar && (
                          <Box>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              display="block"
                              gutterBottom
                            >
                              الوصف الكامل
                            </Typography>
                            <Box
                              sx={{
                                '& p': { margin: '0.5em 0', lineHeight: 1.8 },
                                '& ul, & ol': { paddingRight: '1.5em', margin: '0.5em 0' },
                                '& li': { margin: '0.25em 0' },
                                '& h1, & h2, & h3, & h4, & h5, & h6': {
                                  margin: '0.75em 0 0.5em 0',
                                  fontWeight: 600,
                                },
                                '& strong, & b': { fontWeight: 700 },
                                '& em, & i': { fontStyle: 'italic' },
                                '& u': { textDecoration: 'underline' },
                                '& blockquote': {
                                  borderRight: '3px solid',
                                  borderColor: 'divider',
                                  paddingRight: '1em',
                                  margin: '1em 0',
                                  fontStyle: 'italic',
                                },
                                '& code': {
                                  fontFamily: 'monospace',
                                  bgcolor: 'grey.100',
                                  padding: '0.2em 0.4em',
                                  borderRadius: 1,
                                },
                                '& pre': {
                                  bgcolor: 'grey.100',
                                  padding: '1em',
                                  borderRadius: 1,
                                  overflow: 'auto',
                                },
                                '& img': { maxWidth: '100%', height: 'auto', borderRadius: 1 },
                                '& a': {
                                  color: 'primary.main',
                                  textDecoration: 'none',
                                  '&:hover': { textDecoration: 'underline' },
                                },
                                lineHeight: 1.8,
                                color: 'text.primary',
                              }}
                              dangerouslySetInnerHTML={{ __html: selectedProduct.description.ar }}
                            />
                          </Box>
                        )}
                      </Card>
                    </Grid>
                  )}

                  {/* Additional Information */}
                  <Grid size={{ xs: 12 }}>
                    <Card variant="outlined" sx={{ p: 2 }}>
                      <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, mb: 2 }}>
                        معلومات إضافية
                      </Typography>
                      <Grid container spacing={2}>
                        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            الحالة
                          </Typography>
                          <Chip
                            label={getStatusLabel(selectedProduct.status)}
                            size="small"
                            color={getStatusColor(selectedProduct.status)}
                            sx={{ mt: 0.5 }}
                          />
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            تاريخ الإنشاء
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {selectedProduct.createdAt
                              ? new Date(selectedProduct.createdAt).toLocaleString('en-US', {
                                  year: 'numeric',
                                  month: '2-digit',
                                  day: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : '-'}
                          </Typography>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            آخر تعديل
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {selectedProduct.updatedAt
                              ? new Date(selectedProduct.updatedAt).toLocaleString('en-US', {
                                  year: 'numeric',
                                  month: '2-digit',
                                  day: '2-digit',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })
                              : '-'}
                          </Typography>
                        </Grid>
                        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            display="block"
                            gutterBottom
                          >
                            نقاط المكافآت
                          </Typography>
                          <Typography variant="body2" sx={{ fontWeight: 500 }}>
                            {(selectedProduct.rewardPoints || 0).toLocaleString('en-US')} نقطة
                          </Typography>
                        </Grid>
                      </Grid>
                    </Card>
                  </Grid>
                </Grid>
              </Box>
            </DialogContent>

            <DialogActions sx={{ p: 2, borderTop: '1px solid', borderColor: 'divider' }}>
              <Button
                onClick={() => {
                  // إزالة focus من أي عنصر نشط قبل إغلاق Dialog
                  if (document.activeElement && document.activeElement.blur) {
                    document.activeElement.blur();
                  }
                  // إزالة aria-hidden من root إذا كان موجوداً
                  const root = document.getElementById('root');
                  if (root && root.hasAttribute('aria-hidden')) {
                    root.removeAttribute('aria-hidden');
                  }
                  handleCloseViewDialog();
                }}
              >
                إغلاق
              </Button>
              <Button
                variant="contained"
                color="primary"
                startIcon={<EditIcon />}
                onClick={() => {
                  // إزالة focus من أي عنصر نشط قبل إغلاق Dialog
                  if (document.activeElement && document.activeElement.blur) {
                    document.activeElement.blur();
                  }
                  // إزالة aria-hidden من root إذا كان موجوداً
                  const root = document.getElementById('root');
                  if (root && root.hasAttribute('aria-hidden')) {
                    root.removeAttribute('aria-hidden');
                  }
                  handleCloseViewDialog();
                  setTimeout(() => {
                    handleEdit(selectedProduct);
                  }, 200);
                }}
              >
                تعديل المنتج
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Processing Dialog */}
      <Dialog
        open={processingState.open}
        disableEscapeKeyDown
        aria-labelledby="processing-dialog-title"
        PaperProps={{
          sx: {
            borderRadius: 3,
            p: 2,
            minWidth: 320,
            maxWidth: 450,
            backgroundImage: 'none',
            boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
          },
        }}
      >
        <DialogContent sx={{ textAlign: 'center', py: 4 }}>
          <Box sx={{ mb: 3, position: 'relative', display: 'inline-block' }}>
            {/* Animated Background Blob */}
            <Box
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: 80,
                height: 80,
                borderRadius: '50%',
                bgcolor:
                  processingState.type === 'export'
                    ? 'success.light'
                    : processingState.type === 'import'
                    ? 'primary.light'
                    : 'grey.200',
                opacity: 0.2,
                animation: 'pulse 2s infinite',
                '@keyframes pulse': {
                  '0%': { transform: 'translate(-50%, -50%) scale(0.8)', opacity: 0.2 },
                  '50%': { transform: 'translate(-50%, -50%) scale(1.2)', opacity: 0.1 },
                  '100%': { transform: 'translate(-50%, -50%) scale(0.8)', opacity: 0.2 },
                },
              }}
            />
            <Avatar
              sx={{
                width: 64,
                height: 64,
                bgcolor:
                  processingState.type === 'export'
                    ? 'success.main'
                    : processingState.type === 'import'
                    ? 'primary.main'
                    : 'grey.500',
                boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
              }}
            >
              {processingState.type === 'export' ? (
                <DownloadIcon sx={{ fontSize: 32 }} />
              ) : (
                <UploadIcon sx={{ fontSize: 32 }} />
              )}
            </Avatar>
          </Box>

          <Typography variant="h6" fontWeight={700} gutterBottom id="processing-dialog-title">
            {processingState.type === 'export'
              ? 'تصدير المنتجات'
              : processingState.type === 'import'
              ? 'استيراد المنتجات'
              : 'جاري المعالجة...'}
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 4, minHeight: 20 }}>
            {processingState.status || 'يرجى الانتظار...'}
          </Typography>

          <Box sx={{ width: '100%', mb: 2 }}>
            <LinearProgress
              variant={processingState.total > 0 ? 'determinate' : 'indeterminate'}
              value={
                processingState.total > 0
                  ? (processingState.current / processingState.total) * 100
                  : 0
              }
              sx={{
                height: 8,
                borderRadius: 4,
                bgcolor: (theme) => theme.palette.grey[200],
                '& .MuiLinearProgress-bar': {
                  borderRadius: 4,
                  bgcolor:
                    processingState.type === 'export'
                      ? 'success.main'
                      : processingState.type === 'import'
                      ? 'primary.main'
                      : 'primary.main',
                },
              }}
            />
          </Box>

          {processingState.total > 0 && (
            <Typography variant="caption" color="text.secondary" fontWeight={500}>
              {Math.round((processingState.current / processingState.total) * 100)}%
              {` (${processingState.current} / ${processingState.total})`}
            </Typography>
          )}

          <Typography
            variant="caption"
            display="block"
            sx={{ mt: 3, opacity: 0.6, fontStyle: 'italic' }}
          >
            يرجى عدم إغلاق الصفحة حتى تكتمل العملية
          </Typography>
        </DialogContent>
      </Dialog>

      {/* Column Visibility Menu */}
      <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={() => setAnchorEl(null)}>
        <MenuItem>
          <ListItemText primary="رؤية الأعمدة" />
        </MenuItem>
        <Divider />
        {Object.entries(columnVisibility).map(([column, visible]) => (
          <MenuItem key={column} onClick={() => handleColumnToggle(column)}>
            <Checkbox checked={visible} />
            <ListItemText
              primary={
                column === 'sku'
                  ? 'رمز المنتج'
                  : column === 'barcode'
                  ? 'الباركود'
                  : column === 'category'
                  ? 'الفئة'
                  : column === 'subCategory'
                  ? 'الفئة الفرعية'
                  : column === 'brand'
                  ? 'العلامة التجارية'
                  : column === 'price'
                  ? 'السعر'
                  : column === 'stock'
                  ? 'المخزون'
                  : column === 'status'
                  ? 'الحالة'
                  : column === 'createdAt'
                  ? 'تاريخ الإنشاء'
                  : column === 'updatedAt'
                  ? 'آخر تعديل'
                  : column
              }
            />
          </MenuItem>
        ))}
      </Menu>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={2500}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}
          variant="filled"
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default ProductList;
