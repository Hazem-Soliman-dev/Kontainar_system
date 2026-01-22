import { useState, useEffect } from 'react';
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
  Stack,
  Avatar,
  LinearProgress,
  Checkbox,
  TableSortLabel,
  Card,
  CardContent,
  Divider,
} from '@mui/material';
import {
  Add as AddIcon,
  EditOutlined as EditIcon,
  DeleteOutline as DeleteIcon,
  VisibilityOutlined as ViewIcon,
  Home as HomeIcon,
  NavigateNext as NavigateNextIcon,
  Inventory as InventoryIcon,
  CheckCircleOutline as CheckCircleIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Category as CategoryIcon,
  Folder as FolderIcon,
  FolderOpen as FolderOpenIcon,
  CloudUpload as CloudUploadIcon,
  Upload as UploadIcon,
  Image as ImageIcon,
} from '@mui/icons-material';
import AddModal from '../../../../components/shared/AddModal';
import departmentsAPI from '../../../../api/system/departments';
import storeTypesAPI from '../../../../api/system/storeTypes';

const DepartmentManager = () => {
  // State management
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all'); // main, sub, all
  const [selectedItems, setSelectedItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [formData, setFormData] = useState({
    name: '',
    nameEn: '',
    description: '',
    descriptionEn: '',
    parentDepartment: '',
    status: 'active',
    displayOrder: 0,
    departmentType: 'main', // 'main' or 'sub'
    storeType: '', // نوع المتجر (للقسم الرئيسي فقط)
    image: '', // صورة القسم
    seoKeywords: '', // كلمات SEO
    metaTagKeywords: '', // كلمات الميتا تاج
    metaKeywords: '', // الكلمات الدليلية
  });

  // State للبيانات من API
  const [departmentsData, setDepartmentsData] = useState([]);

  // State لأنواع المتاجر
  const [storeTypesList, setStoreTypesList] = useState([]);

  // تحميل البيانات من API عند التحميل
  useEffect(() => {
    loadDepartments();
    loadStoreTypes();
  }, []);

  // تحميل الأقسام من API
  const loadDepartments = async () => {
    setLoading(true);
    try {
      const response = await departmentsAPI.getAll();
      // DepartmentResource::collection() يعيد البيانات مباشرة كمصفوفة
      let departments = [];
      if (Array.isArray(response)) {
        departments = response;
      } else if (response.success && response.data) {
        departments = Array.isArray(response.data) ? response.data : response.data.data || [];
      } else if (response.data && Array.isArray(response.data)) {
        departments = response.data;
      }

      // تحويل البيانات من API إلى الشكل المتوقع
      // ملاحظة: نحتفظ بـ store_type_id هنا، وسيتم تحويله إلى code عند التعديل
      const formattedData = departments.map((dept) => ({
        id: dept.id,
        name: dept.name,
        nameEn: dept.name_en || '',
        description: dept.description || '',
        descriptionEn: dept.description_en || '',
        parentDepartment: dept.parent_id || null,
        status: dept.enabled ? 'active' : 'inactive',
        displayOrder: dept.sort_order || 0,
        departmentType: dept.parent_id ? 'sub' : 'main',
        storeType: dept.store_type_id || null, // سيتم تحويله إلى code في handleEdit
        image: dept.image || '',
        seoKeywords: dept.seo_keywords || '',
        metaTagKeywords: dept.meta_tag_keywords || '',
        metaKeywords: dept.meta_keywords || '',
        productsCount: 0,
        subDepartmentsCount: dept.sub_departments?.length || 0,
        // تحويل الأقسام الفرعية إلى نفس الشكل
        subDepartments: (dept.sub_departments || []).map((subDept) => ({
          id: subDept.id,
          name: subDept.name,
          nameEn: subDept.name_en || '',
          description: subDept.description || '',
          descriptionEn: subDept.description_en || '',
          parentDepartment: subDept.parent_id || dept.id, // التأكد من وجود parent_id
          status: subDept.enabled !== false ? 'active' : 'inactive',
          displayOrder: subDept.sort_order || 0,
          departmentType: 'sub',
          storeType: subDept.store_type_id || null,
          image: subDept.image || '',
          seoKeywords: subDept.seo_keywords || '',
          metaTagKeywords: subDept.meta_tag_keywords || '',
          metaKeywords: subDept.meta_keywords || '',
          productsCount: 0,
          subDepartmentsCount: 0,
          subDepartments: [],
          createdAt: subDept.created_at,
          updatedAt: subDept.updated_at,
        })),
        createdAt: dept.created_at,
        updatedAt: dept.updated_at,
      }));
      setDepartmentsData(formattedData);
    } catch {
      setError('خطأ في تحميل البيانات');
      setDepartmentsData([]);
    } finally {
      setLoading(false);
    }
  };

  // تحميل أنواع المتاجر من API
  const loadStoreTypes = async () => {
    try {
      const response = await storeTypesAPI.getActive();
      let storeTypes = [];
      if (Array.isArray(response)) {
        storeTypes = response;
      } else if (response.success && response.data) {
        storeTypes = Array.isArray(response.data) ? response.data : response.data.data || [];
      } else if (response.data && Array.isArray(response.data)) {
        storeTypes = response.data;
      }
      setStoreTypesList(storeTypes);
    } catch {
      setStoreTypesList([]);
    }
  };

  // الاستماع لتحديثات أنواع المتاجر
  useEffect(() => {
    const handleStoreTypesUpdate = () => {
      loadStoreTypes();
    };

    try {
      window.addEventListener('storeTypesUpdated', handleStoreTypesUpdate);
    } catch {
      // Silent fail
    }

    return () => {
      try {
        window.removeEventListener('storeTypesUpdated', handleStoreTypesUpdate);
      } catch {
        // Silent fail
      }
    };
  }, []);

  // الاستماع لتحديثات الأقسام
  useEffect(() => {
    const handleDepartmentsUpdate = () => {
      loadDepartments();
    };

    window.addEventListener('departmentsUpdated', handleDepartmentsUpdate);

    return () => {
      window.removeEventListener('departmentsUpdated', handleDepartmentsUpdate);
    };
  }, []);

  // إزالة aria-hidden من root عند فتح Dialogs
  useEffect(() => {
    if (openViewDialog || openDeleteDialog) {
      // استخدام setTimeout لضمان تنفيذ الكود بعد أن يضيف MUI aria-hidden
      const timer = setTimeout(() => {
        const root = document.getElementById('root');
        if (root && root.hasAttribute('aria-hidden')) {
          root.removeAttribute('aria-hidden');
        }
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [openViewDialog, openDeleteDialog]);

  // استخدام البيانات من API فقط
  const currentDepartmentsData = departmentsData;

  // API يعيد جميع الأقسام (رئيسية وفرعية) في قائمة واحدة
  // الأقسام الفرعية في subDepartments هي فقط للعلاقة (للعرض في التفاصيل)
  // لكن الأقسام الفرعية موجودة أيضاً في القائمة الرئيسية من API
  // لذلك نستخدم جميع الأقسام من currentDepartmentsData فقط
  // ونزيل التكرار بناءً على id لضمان عدم وجود أقسام مكررة
  const flatDepartmentsData = currentDepartmentsData.filter(
    (dept, index, self) => index === self.findIndex((d) => d.id === dept.id),
  );

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
    }, 1000);
  }, []);

  const notify = (action, details) => {
    setSnackbar({
      open: true,
      message: `تم تنفيذ: ${action} - ${details}`,
      severity: 'success',
    });
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSelectItem = (id) => {
    setSelectedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSelectAll = () => {
    if (selectedItems.length === filteredData.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(filteredData.map((item) => item.id));
    }
  };

  const handleSort = (property) => {
    const isAsc = sortBy === property && sortOrder === 'asc';
    setSortOrder(isAsc ? 'desc' : 'asc');
    setSortBy(property);
  };

  const handleView = (department, event) => {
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
    setSelectedDepartment(department);
    setOpenViewDialog(true);
  };

  const handleEdit = (department) => {
    setSelectedDepartment(department);

    // تحويل store_type_id إلى code إذا كان storeType رقم
    let storeTypeValue = department.storeType || '';
    if (storeTypeValue && storeTypesList.length > 0) {
      // إذا كانت القيمة رقم (store_type_id)، ابحث عن code المقابل
      const storeTypeObj = storeTypesList.find(
        (st) => st.id === parseInt(storeTypeValue) || String(st.id) === String(storeTypeValue),
      );
      if (storeTypeObj) {
        storeTypeValue = storeTypeObj.code;
      } else if (!storeTypesList.some((st) => st.code === storeTypeValue)) {
        // إذا لم يكن code موجوداً في القائمة، اجعله فارغاً
        storeTypeValue = '';
      }
    }

    setFormData({
      name: department.name || '',
      nameEn: department.nameEn || '',
      description: department.description || '',
      descriptionEn: department.descriptionEn || '',
      parentDepartment: department.parentDepartment || '',
      status: department.status || 'active',
      displayOrder: department.displayOrder || 0,
      departmentType: department.parentDepartment ? 'sub' : 'main',
      storeType: storeTypeValue,
      image: department.image || '',
      seoKeywords: department.seoKeywords || '',
      metaTagKeywords: department.metaTagKeywords || '',
      metaKeywords: department.metaKeywords || '',
    });
    setOpenDialog(true);
  };

  const handleDelete = (department) => {
    setSelectedDepartment(department);
    setOpenDeleteDialog(true);
  };

  // معالجة رفع الصورة
  const handleImageUpload = (file) => {
    // التحقق من نوع الملف
    if (!file.type.startsWith('image/')) {
      setSnackbar({
        open: true,
        message: 'يرجى اختيار ملف صورة صحيح',
        severity: 'error',
      });
      return;
    }

    // التحقق من حجم الملف (10MB) - زدت الحجم قليلاً للسماح بجودة أعلى
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      setSnackbar({
        open: true,
        message: 'حجم الصورة كبير جداً. الحد الأقصى هو 10MB',
        severity: 'error',
      });
      return;
    }

    // قراءة الملف وتحويله إلى base64 بدون ضغط
    const reader = new FileReader();
    reader.onload = (e) => {
      setFormData((prev) => ({
        ...prev,
        image: e.target.result,
      }));
      setSnackbar({
        open: true,
        message: 'تم رفع الصورة بنجاح',
        severity: 'success',
      });
    };
    reader.onerror = () => {
      setSnackbar({
        open: true,
        message: 'حدث خطأ أثناء قراءة الصورة',
        severity: 'error',
      });
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    // التحقق من اسم القسم (مطلوب)
    if (!formData.name || !formData.name.trim()) {
      setSnackbar({
        open: true,
        message: 'يرجى إدخال اسم القسم بالعربية',
        severity: 'error',
      });
      return;
    }

    // التحقق من أن القسم الفرعي له قسم رئيسي
    if (formData.departmentType === 'sub' && !formData.parentDepartment) {
      setSnackbar({
        open: true,
        message: 'يرجى اختيار القسم الرئيسي للقسم الفرعي',
        severity: 'error',
      });
      return;
    }

    // التحقق من اختيار نوع المتجر للقسم الرئيسي
    if (formData.departmentType === 'main' && !formData.storeType) {
      setSnackbar({
        open: true,
        message: 'يرجى اختيار نوع المتجر للقسم الرئيسي',
        severity: 'error',
      });
      return;
    }

    setLoading(true);

    try {
      // البحث عن storeType ID من code إذا كان القسم رئيسي
      let storeTypeId = null;
      if (formData.departmentType === 'main') {
        if (!formData.storeType) {
          setSnackbar({
            open: true,
            message: 'يرجى اختيار نوع المتجر للقسم الرئيسي',
            severity: 'error',
          });
          setLoading(false);
          return;
        }

        const storeTypeObj = storeTypesList.find(
          (st) =>
            st.code === formData.storeType ||
            st.id === parseInt(formData.storeType) ||
            String(st.id) === formData.storeType,
        );

        if (!storeTypeObj) {
          setSnackbar({
            open: true,
            message: 'نوع المتجر المحدد غير موجود. يرجى اختيار نوع متجر صحيح',
            severity: 'error',
          });
          setLoading(false);
          return;
        }

        storeTypeId = storeTypeObj.id;
      }

      // تحضير البيانات للإرسال إلى API
      const departmentData = {
        name: formData.name.trim(),
        type: formData.departmentType,
        enabled: formData.status === 'active',
        sort_order: parseInt(formData.displayOrder) || 0,
      };

      // إضافة الحقول الاختيارية فقط إذا كانت موجودة
      if (formData.nameEn?.trim()) {
        departmentData.name_en = formData.nameEn.trim();
      }

      if (formData.description?.trim()) {
        departmentData.description = formData.description.trim();
      }

      if (formData.descriptionEn?.trim()) {
        departmentData.description_en = formData.descriptionEn.trim();
      }

      // إضافة code
      departmentData.code = formData.name
        .toLowerCase()
        .replace(/\s+/g, '_')
        .replace(/[^a-z0-9_]/g, '');

      // إضافة parent_id للقسم الفرعي فقط (مطلوب)
      if (formData.departmentType === 'sub') {
        if (!formData.parentDepartment) {
          setSnackbar({
            open: true,
            message: 'يرجى اختيار القسم الرئيسي للقسم الفرعي',
            severity: 'error',
          });
          setLoading(false);
          return;
        }
        departmentData.parent_id = parseInt(formData.parentDepartment);
      }

      // إضافة store_type_id للقسم الرئيسي فقط (مطلوب)
      if (formData.departmentType === 'main') {
        if (!storeTypeId) {
          setSnackbar({
            open: true,
            message: 'يرجى اختيار نوع المتجر للقسم الرئيسي',
            severity: 'error',
          });
          setLoading(false);
          return;
        }
        departmentData.store_type_id = storeTypeId;
      }

      // إضافة SEO keywords
      if (formData.seoKeywords?.trim()) {
        departmentData.seo_keywords = formData.seoKeywords.trim();
      }

      if (formData.metaKeywords?.trim()) {
        departmentData.meta_keywords = formData.metaKeywords.trim();
      }

      // التعامل مع الصورة
      if (formData.image) {
        const isBase64 = formData.image.startsWith('data:image');
        if (isBase64) {
          // إرسال الصورة كـ base64
          departmentData.image = formData.image;
        } else if (formData.image.trim() === '') {
          // إذا كانت الصورة فارغة، أرسل null
          departmentData.image = null;
        }

        // إذا كانت URL موجودة (صورة قديمة)، لا ترسلها (سيتم الاحتفاظ بها)
      } else if (selectedDepartment && selectedDepartment.image) {
        // إذا كان القسم موجوداً وكانت الصورة فارغة، يعني تم حذفها
        departmentData.image = null;
      }

      let response;
      if (selectedDepartment) {
        // تحديث
        response = await departmentsAPI.update(selectedDepartment.id, departmentData);
      } else {
        // إضافة جديد
        response = await departmentsAPI.create(departmentData);
      }

      // التحقق من الاستجابة
      if (response && response.success) {
        // إرسال event لتحديث القوائم
        window.dispatchEvent(new CustomEvent('departmentsUpdated'));

        setOpenDialog(false);
        setFormData({
          name: '',
          nameEn: '',
          description: '',
          descriptionEn: '',
          parentDepartment: '',
          status: 'active',
          displayOrder: 0,
          departmentType: 'main',
          storeType: '',
          image: '',
          seoKeywords: '',
          metaTagKeywords: '',
          metaKeywords: '',
        });
        setSelectedDepartment(null);
        notify('حفظ القسم', selectedDepartment ? 'تم تحديث القسم بنجاح' : 'تم إضافة القسم بنجاح');
        await loadDepartments();
      } else {
        // معالجة الأخطاء من API
        let errorMessage = 'حدث خطأ أثناء حفظ القسم';

        if (response) {
          if (response.message) {
            errorMessage = response.message;
          } else if (response.errors) {
            // إذا كانت هناك أخطاء validation
            const errorMessages = Object.values(response.errors).flat().join(', ');
            errorMessage = errorMessages || errorMessage;
          }
        }

        setSnackbar({
          open: true,
          message: errorMessage,
          severity: 'error',
        });
      }
    } catch (error) {
      // Error saving department

      // معالجة الأخطاء بشكل أفضل
      let errorMessage = 'حدث خطأ أثناء حفظ القسم';

      if (error.message) {
        errorMessage = error.message;
      } else if (error.response) {
        // إذا كان هناك response من API
        try {
          const errorData = await error.response.json();
          if (errorData.message) {
            errorMessage = errorData.message;
          } else if (errorData.errors) {
            const errorMessages = Object.values(errorData.errors).flat().join(', ');
            errorMessage = errorMessages || errorMessage;
          }
        } catch {
          // إذا فشل parsing JSON
          errorMessage = error.response.statusText || errorMessage;
        }
      }

      setSnackbar({
        open: true,
        message: errorMessage,
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    setLoading(true);
    try {
      const response = await departmentsAPI.delete(selectedDepartment.id);
      if (response.success) {
        window.dispatchEvent(new CustomEvent('departmentsUpdated'));
        setOpenDeleteDialog(false);
        setSelectedDepartment(null);
        notify('حذف القسم', 'تم حذف القسم');
        await loadDepartments();
      } else {
        setSnackbar({
          open: true,
          message: response.message || 'حدث خطأ أثناء حذف القسم',
          severity: 'error',
        });
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: error.message || 'حدث خطأ أثناء حذف القسم',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedItems.length === 0) {
      return;
    }

    setLoading(true);
    try {
      // حذف جميع الأقسام المحددة
      const deletePromises = selectedItems.map((id) => departmentsAPI.delete(id));
      const results = await Promise.allSettled(deletePromises);

      // حساب عدد الأقسام المحذوفة بنجاح
      const successCount = results.filter(
        (result) => result.status === 'fulfilled' && result.value?.success,
      ).length;
      const failedCount = selectedItems.length - successCount;

      // إرسال event لتحديث القوائم
      window.dispatchEvent(new CustomEvent('departmentsUpdated'));

      // إعادة تحميل الأقسام
      await loadDepartments();

      // إفراغ قائمة الأقسام المحددة
      setSelectedItems([]);

      // عرض رسالة النجاح أو الخطأ
      if (failedCount === 0) {
        notify('حذف جماعي', `تم حذف ${successCount} قسم بنجاح`);
      } else if (successCount > 0) {
        notify('حذف جماعي', `تم حذف ${successCount} قسم، فشل حذف ${failedCount} قسم`);
      } else {
        setSnackbar({
          open: true,
          message: 'فشل حذف جميع الأقسام المحددة',
          severity: 'error',
        });
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: error.message || 'حدث خطأ أثناء حذف الأقسام المحددة',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'error';
      default:
        return 'default';
    }
  };

  const filteredData = flatDepartmentsData.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.nameEn?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchesType =
      typeFilter === 'all' ||
      (typeFilter === 'main' && !item.parentDepartment) ||
      (typeFilter === 'sub' && item.parentDepartment);
    return matchesSearch && matchesStatus && matchesType;
  });

  const sortedData = [...filteredData].sort((a, b) => {
    let aValue = a[sortBy];
    let bValue = b[sortBy];

    if (typeof aValue === 'string') {
      aValue = aValue.toLowerCase();
      bValue = bValue.toLowerCase();
    }

    if (sortOrder === 'asc') {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
    }
  });

  const mainDepartments = currentDepartmentsData.filter((dept) => !dept.parentDepartment);

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" gutterBottom color="primary.main">
          مدير الأقسام
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          إدارة الأقسام الرئيسية والفرعية للمنتجات.
        </Typography>
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mt: 1 }}>
          <Link color="inherit" href="/system">
            <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
            لوحة التحكم
          </Link>
          <Link color="inherit" href="/system/catalog">
            الكتالوج
          </Link>
          <Typography color="text.primary">مدير الأقسام</Typography>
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
                  <CategoryIcon />
                </Avatar>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'primary.main', mb: 1 }}>
                {mainDepartments.length}
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                الأقسام الرئيسية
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
                  <FolderIcon />
                </Avatar>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'success.main', mb: 1 }}>
                {flatDepartmentsData.filter((d) => d.parentDepartment).length}
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                الأقسام الفرعية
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
                  <CheckCircleIcon />
                </Avatar>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'warning.main', mb: 1 }}>
                {flatDepartmentsData.filter((d) => d.status === 'active').length}
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                الأقسام النشطة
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
                'linear-gradient(135deg, rgba(156, 39, 176, 0.1) 0%, rgba(156, 39, 176, 0.05) 100%)',
              border: '1px solid rgba(156, 39, 176, 0.2)',
              borderRadius: 3,
              transition: 'all 0.3s ease',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: '0 8px 25px rgba(156, 39, 176, 0.15)',
              },
            }}
          >
            <CardContent sx={{ p: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                <Avatar sx={{ bgcolor: 'secondary.main', width: 48, height: 48, mr: 2 }}>
                  <InventoryIcon />
                </Avatar>
              </Box>
              <Typography variant="h3" sx={{ fontWeight: 700, color: 'secondary.main', mb: 1 }}>
                {flatDepartmentsData.reduce((sum, d) => sum + (d.productsCount || 0), 0)}
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
                إجمالي المنتجات
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              fullWidth
              label="البحث في الأقسام"
              size="small"
              placeholder="البحث في الأقسام..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <FormControl fullWidth size="small">
              <InputLabel>الحالة</InputLabel>
              <Select
                value={statusFilter}
                label="الحالة"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="all">الكل</MenuItem>
                <MenuItem value="active">نشط</MenuItem>
                <MenuItem value="inactive">غير نشط</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <FormControl fullWidth size="small">
              <InputLabel>النوع</InputLabel>
              <Select
                value={typeFilter}
                label="النوع"
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <MenuItem value="all">الكل</MenuItem>
                <MenuItem value="main">رئيسي</MenuItem>
                <MenuItem value="sub">فرعي</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 2 }}>
            <Button
              variant="outlined"
              size="small"
              fullWidth
              startIcon={<FilterIcon />}
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setTypeFilter('all');
              }}
            >
              إعادة تعيين
            </Button>
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              fullWidth
              onClick={() => {
                setSelectedDepartment(null);
                setFormData({
                  name: '',
                  nameEn: '',
                  description: '',
                  descriptionEn: '',
                  parentDepartment: '',
                  status: 'active',
                  displayOrder: 0,
                  departmentType: 'main',
                  storeType: '',
                  image: '',
                  seoKeywords: '',
                  metaTagKeywords: '',
                  metaKeywords: '',
                });
                setOpenDialog(true);
              }}
            >
              إضافة قسم
            </Button>
          </Grid>
        </Grid>
      </Paper>

      {/* Table */}
      <Paper>
        <Toolbar>
          <Typography variant="h6" sx={{ flex: 1 }}>
            قائمة الأقسام
          </Typography>
          {selectedItems.length > 0 && (
            <Button size="small" color="error" onClick={handleDeleteSelected} disabled={loading}>
              حذف المحدد ({selectedItems.length})
            </Button>
          )}
        </Toolbar>

        {loading ? (
          <Box sx={{ p: 2 }}>
            <LinearProgress />
            {[...Array(5)].map((_, index) => (
              <Skeleton key={index} height={60} sx={{ mb: 1 }} />
            ))}
          </Box>
        ) : error ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Alert severity="error">خطأ في تحميل الأقسام. يرجى المحاولة مرة أخرى.</Alert>
          </Box>
        ) : sortedData.length === 0 ? (
          <Box sx={{ p: 4, textAlign: 'center' }}>
            <Alert severity="info">لم يتم العثور على أقسام. أضف أول قسم.</Alert>
          </Box>
        ) : (
          <>
            <Table>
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
                      اسم القسم
                    </TableSortLabel>
                  </TableCell>
                  <TableCell>النوع</TableCell>
                  <TableCell>الوصف</TableCell>
                  <TableCell>القسم الرئيسي</TableCell>
                  <TableCell>عدد المنتجات</TableCell>
                  <TableCell>
                    <TableSortLabel
                      active={sortBy === 'status'}
                      direction={sortBy === 'status' ? sortOrder : 'asc'}
                      onClick={() => handleSort('status')}
                    >
                      الحالة
                    </TableSortLabel>
                  </TableCell>
                  <TableCell align="right">الإجراءات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {sortedData
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((item) => {
                    const isSub = !!item.parentDepartment;
                    const parentDept = isSub
                      ? currentDepartmentsData.find((d) => d.id === item.parentDepartment)
                      : null;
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
                              src={item.image}
                              alt={item.name}
                              sx={{
                                width: 60,
                                height: 60,
                                mr: 2,
                                bgcolor: isSub ? 'secondary.main' : 'primary.main',
                              }}
                            >
                              {isSub ? <FolderIcon /> : <FolderOpenIcon />}
                            </Avatar>
                            <Box>
                              <Typography variant="subtitle2">{item.name}</Typography>
                              {item.nameEn && (
                                <Typography variant="caption" color="text.secondary">
                                  {item.nameEn}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={isSub ? 'فرعي' : 'رئيسي'}
                            size="small"
                            color={isSub ? 'secondary' : 'primary'}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" noWrap sx={{ maxWidth: 300 }}>
                            {item.description || '-'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          {parentDept ? (
                            <Typography variant="body2">{parentDept.name}</Typography>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              -
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2">{item.productsCount || 0}</Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={item.status === 'active' ? 'نشط' : 'غير نشط'}
                            size="small"
                            color={getStatusColor(item.status)}
                          />
                        </TableCell>
                        <TableCell align="right">
                          <Stack direction="row" spacing={1} justifyContent="flex-end">
                            <Tooltip title="عرض التفاصيل" arrow>
                              <IconButton size="small" onClick={(e) => handleView(item, e)}>
                                <ViewIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="تعديل القسم" arrow>
                              <IconButton size="small" onClick={() => handleEdit(item)}>
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="حذف القسم" arrow>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => handleDelete(item)}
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
            <TablePagination
              rowsPerPageOptions={[5, 10, 25, 50]}
              component="div"
              count={sortedData.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </>
        )}
      </Paper>

      {/* Add/Edit Dialog */}
      <AddModal
        open={openDialog}
        onClose={() => {
          setOpenDialog(false);
          setSelectedDepartment(null);
          setFormData({
            name: '',
            nameEn: '',
            description: '',
            descriptionEn: '',
            parentDepartment: '',
            status: 'active',
            displayOrder: 0,
            departmentType: 'main',
            storeType: '',
            image: '',
            seoKeywords: '',
            metaTagKeywords: '',
            metaKeywords: '',
          });
        }}
        onSave={handleSave}
        loading={loading}
        titleAr={selectedDepartment ? 'تعديل القسم' : 'إضافة قسم جديد'}
        titleEn={selectedDepartment ? 'Edit Department' : 'Add New Department'}
        maxWidth="md"
      >
        <Grid container spacing={2} sx={{ mt: 1 }}>
          {/* نوع القسم - رئيسي أو فرعي */}
          <Grid size={{ xs: 12 }}>
            <FormControl fullWidth>
              <InputLabel>نوع القسم</InputLabel>
              <Select
                label="نوع القسم"
                value={formData.departmentType}
                onChange={(e) => {
                  const newType = e.target.value;
                  setFormData({
                    ...formData,
                    departmentType: newType,
                    // إذا تم تغيير النوع إلى رئيسي، امسح القسم الرئيسي
                    parentDepartment: newType === 'main' ? '' : formData.parentDepartment,
                    // إذا تم تغيير النوع إلى فرعي، امسح storeType
                    storeType: newType === 'sub' ? '' : formData.storeType,
                  });
                }}
                disabled={!!selectedDepartment} // تعطيل التعديل عند التعديل
              >
                <MenuItem value="main">قسم رئيسي</MenuItem>
                <MenuItem value="sub">قسم فرعي</MenuItem>
              </Select>
              {selectedDepartment && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ mt: 0.5, display: 'block' }}
                >
                  لا يمكن تغيير نوع القسم أثناء التعديل
                </Typography>
              )}
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="اسم القسم"
              placeholder="أدخل اسم القسم"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField
              fullWidth
              label="Department Name (English)"
              placeholder="Enter department name in English"
              value={formData.nameEn}
              onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="الوصف"
              placeholder="أدخل وصف القسم"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              multiline
              rows={3}
              label="Description (English)"
              placeholder="Enter department description in English"
              value={formData.descriptionEn}
              onChange={(e) => setFormData({ ...formData, descriptionEn: e.target.value })}
            />
          </Grid>
          {/* إظهار حقل نوع المتجر فقط إذا كان القسم رئيسي */}
          {formData.departmentType === 'main' && (
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>نوع المتجر *</InputLabel>
                <Select
                  label="نوع المتجر *"
                  value={
                    // التأكد من أن القيمة موجودة في الخيارات المتاحة
                    formData.storeType &&
                    storeTypesList.some((st) => st.code === formData.storeType)
                      ? formData.storeType
                      : ''
                  }
                  onChange={(e) => setFormData({ ...formData, storeType: e.target.value })}
                  required
                  disabled={!!selectedDepartment} // تعطيل التعديل عند التعديل
                >
                  <MenuItem value="">اختر نوع المتجر</MenuItem>
                  {storeTypesList.map((storeType) => (
                    <MenuItem key={storeType.id} value={storeType.code}>
                      {storeType.name}
                    </MenuItem>
                  ))}
                </Select>
                {selectedDepartment && (
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    sx={{ mt: 0.5, display: 'block' }}
                  >
                    لا يمكن تغيير نوع المتجر أثناء التعديل
                  </Typography>
                )}
              </FormControl>
            </Grid>
          )}

          {/* إظهار حقل القسم الرئيسي فقط إذا كان القسم فرعي */}
          {formData.departmentType === 'sub' && (
            <Grid size={{ xs: 12, md: 6 }}>
              <FormControl fullWidth>
                <InputLabel>القسم الرئيسي *</InputLabel>
                <Select
                  label="القسم الرئيسي *"
                  value={formData.parentDepartment}
                  onChange={(e) => setFormData({ ...formData, parentDepartment: e.target.value })}
                  required
                >
                  <MenuItem value="">اختر القسم الرئيسي</MenuItem>
                  {mainDepartments.map((dept) => (
                    <MenuItem key={dept.id} value={dept.id}>
                      {dept.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          )}
          <Grid size={{ xs: 12, md: 6 }}>
            <FormControl fullWidth>
              <InputLabel>الحالة</InputLabel>
              <Select
                label="الحالة"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <MenuItem value="active">نشط</MenuItem>
                <MenuItem value="inactive">غير نشط</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              type="number"
              label="ترتيب العرض"
              placeholder="0"
              value={formData.displayOrder}
              onChange={(e) =>
                setFormData({ ...formData, displayOrder: parseInt(e.target.value) || 0 })
              }
              helperText="ترتيب عرض القسم في القوائم"
            />
          </Grid>

          {/* صورة القسم */}
          <Grid size={{ xs: 12 }}>
            <Typography variant="h6" gutterBottom>
              <ImageIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
              صورة القسم
            </Typography>
            {formData.image ? (
              <Box
                sx={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  maxWidth: 600,
                  width: '100%',
                  mb: 2,
                  mx: 'auto',
                }}
              >
                <Box
                  component="img"
                  src={formData.image}
                  alt="صورة القسم"
                  sx={{
                    width: '100%',
                    height: 'auto',
                    maxHeight: 500,
                    borderRadius: 2,
                    border: '1px solid',
                    borderColor: 'divider',
                    objectFit: 'contain',
                  }}
                />
                <IconButton
                  color="error"
                  sx={{
                    position: 'absolute',
                    top: 8,
                    right: 8,
                    bgcolor: 'rgba(255, 255, 255, 0.9)',
                    '&:hover': {
                      bgcolor: 'rgba(255, 255, 255, 1)',
                    },
                  }}
                  onClick={() => {
                    setFormData((prev) => ({ ...prev, image: '' }));
                  }}
                >
                  <DeleteIcon />
                </IconButton>
                <Button
                  variant="outlined"
                  startIcon={<UploadIcon />}
                  onClick={() => {
                    document.getElementById('department-manager-image-upload').click();
                  }}
                  sx={{ mt: 2 }}
                >
                  تغيير الصورة
                </Button>
              </Box>
            ) : (
              <Box
                sx={{
                  textAlign: 'center',
                  py: 4,
                  px: 3,
                  border: 2,
                  borderStyle: 'dashed',
                  borderRadius: 2,
                  borderColor: 'primary.main',
                  maxWidth: 500,
                  width: '100%',
                  mx: 'auto',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  '&:hover': {
                    borderColor: 'primary.dark',
                    bgcolor: 'action.hover',
                  },
                }}
                onClick={() => {
                  document.getElementById('department-manager-image-upload').click();
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const files = Array.from(e.dataTransfer.files);
                  if (files.length > 0 && files[0].type.startsWith('image/')) {
                    handleImageUpload(files[0]);
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                }}
              >
                <CloudUploadIcon sx={{ fontSize: 48, mb: 2, color: 'primary.main' }} />
                <Typography variant="h6" gutterBottom>
                  رفع صورة القسم
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  اسحب وأفلت الصورة هنا أو انقر للتصفح
                </Typography>
                <Button variant="contained" startIcon={<UploadIcon />} sx={{ mr: 2 }}>
                  رفع الصورة
                </Button>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                  الصيغ المدعومة: JPG, PNG, WEBP (حد أقصى 5MB)
                </Typography>
              </Box>
            )}
            <input
              id="department-manager-image-upload"
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  handleImageUpload(file);
                }
              }}
            />
          </Grid>

          {/* SEO Section */}
          <Grid size={{ xs: 12 }}>
            <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
              إعدادات SEO
            </Typography>
          </Grid>

          {/* SEO Keywords */}
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="كلمات SEO"
              value={formData.seoKeywords || ''}
              onChange={(e) => setFormData({ ...formData, seoKeywords: e.target.value })}
              placeholder="كلمات SEO مفصولة بفواصل"
              helperText="الكلمات المفتاحية لتحسين محركات البحث"
            />
          </Grid>

          {/* Meta Tag Keywords */}
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="كلمات الميتا تاج"
              value={formData.metaTagKeywords || ''}
              onChange={(e) => setFormData({ ...formData, metaTagKeywords: e.target.value })}
              placeholder="كلمات الميتا تاج مفصولة بفواصل"
              helperText="كلمات الميتا تاج لتحسين محركات البحث"
            />
          </Grid>

          {/* Meta Keywords */}
          <Grid size={{ xs: 12 }}>
            <TextField
              fullWidth
              label="الكلمات الدليلية"
              value={formData.metaKeywords || ''}
              onChange={(e) => {
                // إضافة فاصلة تلقائياً عند كتابة كلمة جديدة
                let value = e.target.value;
                // إزالة المسافات الزائدة
                value = value.replace(/\s+/g, ' ').trim();
                // استبدال المسافات بفواصل إذا لم تكن هناك فواصل
                if (value && !value.includes(',')) {
                  // إذا كان المستخدم يكتب كلمة جديدة بعد مسافة، أضف فاصلة
                  const words = value.split(' ');
                  if (words.length > 1) {
                    value = words.join(', ');
                  }
                }
                setFormData({ ...formData, metaKeywords: value });
              }}
              onBlur={(e) => {
                // عند فقدان التركيز، تأكد من وجود فواصل بين الكلمات
                let value = e.target.value;
                if (value) {
                  // استبدال المسافات المتعددة بفواصل
                  value = value
                    .split(/[,\s]+/)
                    .filter((word) => word.trim())
                    .join(', ');
                  setFormData({ ...formData, metaKeywords: value });
                }
              }}
              placeholder="أدخل الكلمات الدليلية مفصولة بفواصل (مثال: كلمة1، كلمة2، كلمة3)"
              helperText="الكلمات الدليلية لتحسين محركات البحث - استخدم الفاصلة للفصل بين الكلمات"
            />
          </Grid>
        </Grid>
      </AddModal>

      {/* Delete Dialog */}
      <Dialog
        open={openDeleteDialog}
        onClose={(_event, _reason) => {
          // إزالة focus من أي عنصر نشط قبل إغلاق Dialog
          if (document.activeElement && document.activeElement.blur) {
            document.activeElement.blur();
          }
          // إزالة aria-hidden من root إذا كان موجوداً
          const root = document.getElementById('root');
          if (root && root.hasAttribute('aria-hidden')) {
            root.removeAttribute('aria-hidden');
          }
          setOpenDeleteDialog(false);
        }}
        disableEnforceFocus={true}
        disableAutoFocus={true}
        disableRestoreFocus={true}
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
      >
        <DialogTitle>حذف القسم</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            هل أنت متأكد من حذف هذا القسم؟
          </Typography>
          {selectedDepartment && (
            <Box sx={{ p: 2, borderRadius: 1 }}>
              <Typography variant="subtitle2">{selectedDepartment.name}</Typography>
              <Typography variant="body2" color="text.secondary">
                {selectedDepartment.description || 'لا يوجد وصف'}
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

      {/* View Dialog */}
      <Dialog
        open={openViewDialog}
        onClose={(_event, _reason) => {
          // إزالة focus من أي عنصر نشط قبل إغلاق Dialog
          if (document.activeElement && document.activeElement.blur) {
            document.activeElement.blur();
          }
          // إزالة aria-hidden من root إذا كان موجوداً
          const root = document.getElementById('root');
          if (root && root.hasAttribute('aria-hidden')) {
            root.removeAttribute('aria-hidden');
          }
          setOpenViewDialog(false);
        }}
        maxWidth="md"
        fullWidth
        disableEnforceFocus={true}
        disableAutoFocus={true}
        disableRestoreFocus={true}
        disableScrollLock={false}
        disablePortal={false}
        aria-labelledby="department-details-dialog-title"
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
        <DialogTitle id="department-details-dialog-title">تفاصيل القسم</DialogTitle>
        <DialogContent>
          {selectedDepartment && (
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid size={{ xs: 12 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  {selectedDepartment.image ? (
                    <Box
                      component="img"
                      src={selectedDepartment.image}
                      alt={selectedDepartment.name}
                      sx={{
                        width: 100,
                        height: 100,
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: 'divider',
                        objectFit: 'cover',
                        mr: 2,
                      }}
                    />
                  ) : (
                    <Avatar
                      sx={{
                        width: 60,
                        height: 60,
                        mr: 2,
                        bgcolor: selectedDepartment.parentDepartment
                          ? 'secondary.main'
                          : 'primary.main',
                      }}
                    >
                      {selectedDepartment.parentDepartment ? <FolderIcon /> : <FolderOpenIcon />}
                    </Avatar>
                  )}
                  <Box>
                    <Typography variant="h6">{selectedDepartment.name}</Typography>
                    {selectedDepartment.nameEn && (
                      <Typography variant="body2" color="text.secondary">
                        {selectedDepartment.nameEn}
                      </Typography>
                    )}
                  </Box>
                </Box>
                <Divider sx={{ my: 2 }} />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <Typography variant="subtitle2" gutterBottom>
                  الوصف
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedDepartment.description || 'لا يوجد وصف'}
                </Typography>
                {selectedDepartment.descriptionEn && (
                  <>
                    <Typography variant="subtitle2" gutterBottom sx={{ mt: 2 }}>
                      Description (English)
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {selectedDepartment.descriptionEn}
                    </Typography>
                  </>
                )}
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" gutterBottom>
                  النوع
                </Typography>
                <Chip
                  label={selectedDepartment.parentDepartment ? 'فرعي' : 'رئيسي'}
                  size="small"
                  color={selectedDepartment.parentDepartment ? 'secondary' : 'primary'}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" gutterBottom>
                  الحالة
                </Typography>
                <Chip
                  label={selectedDepartment.status === 'active' ? 'نشط' : 'غير نشط'}
                  size="small"
                  color={getStatusColor(selectedDepartment.status)}
                />
              </Grid>
              {selectedDepartment.parentDepartment && (
                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    القسم الرئيسي
                  </Typography>
                  <Typography variant="body2">
                    {currentDepartmentsData.find(
                      (d) => d.id === selectedDepartment.parentDepartment,
                    )?.name || '-'}
                  </Typography>
                </Grid>
              )}
              {!selectedDepartment.parentDepartment && selectedDepartment.subDepartments && (
                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle2" gutterBottom>
                    الأقسام الفرعية ({selectedDepartment.subDepartments.length})
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    {selectedDepartment.subDepartments.map((sub) => (
                      <Chip key={sub.id} label={sub.name} size="small" variant="outlined" />
                    ))}
                  </Stack>
                </Grid>
              )}
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" gutterBottom>
                  عدد المنتجات
                </Typography>
                <Typography variant="body2">{selectedDepartment.productsCount || 0}</Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="subtitle2" gutterBottom>
                  ترتيب العرض
                </Typography>
                <Typography variant="body2">{selectedDepartment.displayOrder || 0}</Typography>
              </Grid>

              {/* SEO Information */}
              {(selectedDepartment.seoKeywords ||
                selectedDepartment.metaTagKeywords ||
                selectedDepartment.metaKeywords) && (
                <>
                  <Grid size={{ xs: 12 }}>
                    <Divider sx={{ my: 2 }} />
                    <Typography variant="h6" gutterBottom>
                      إعدادات SEO
                    </Typography>
                  </Grid>
                  {selectedDepartment.seoKeywords && (
                    <Grid size={{ xs: 12 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        كلمات SEO
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {selectedDepartment.seoKeywords}
                      </Typography>
                    </Grid>
                  )}
                  {selectedDepartment.metaTagKeywords && (
                    <Grid size={{ xs: 12 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        كلمات الميتا تاج
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {selectedDepartment.metaTagKeywords}
                      </Typography>
                    </Grid>
                  )}
                  {selectedDepartment.metaKeywords && (
                    <Grid size={{ xs: 12 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        الكلمات الدليلية
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {selectedDepartment.metaKeywords}
                      </Typography>
                    </Grid>
                  )}
                </>
              )}
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenViewDialog(false)}>إغلاق</Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={2500}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        sx={{ zIndex: 99999 }}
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

export default DepartmentManager;
export { DepartmentManager };
