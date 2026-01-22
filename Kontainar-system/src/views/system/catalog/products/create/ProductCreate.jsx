import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useEditor, EditorContent } from '@tiptap/react';
import { Extension, Mark } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import TiptapImage from '@tiptap/extension-image';
// import TiptapLink from '@tiptap/extension-link'; // Removed to avoid duplicate warning
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { Highlight } from '@tiptap/extension-highlight';
import FontFamily from '@tiptap/extension-font-family';
import {
  Box,
  Typography,
  Paper,
  Grid,
  TextField,
  Button,
  Breadcrumbs,
  Link,
  Alert,
  Snackbar,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  Divider,
  Stack,
  Switch,
  FormControlLabel,
  CircularProgress,
  Tabs,
  Tab,
  IconButton,
  Tooltip,
  Avatar,
  Autocomplete,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import DepartmentManagerDialog from '../../departments/DepartmentManagerDialog';
import BrandManagerDialog from '../../brands/BrandManagerDialog';
import productsAPI from '../../../../../api/system/products';
import departmentsAPI from '../../../../../api/system/departments';
import brandsAPI from '../../../../../api/system/brands';
import storeTypesAPI from '../../../../../api/system/storeTypes';
import StoreTypeManagerDialog from '../../store-types/StoreTypeManagerDialog';
import optionsAPI from '../../../../../api/system/options';
import specificationsAPI from '../../../../../api/system/specifications';
import SpecificationDialog from '../../specifications/SpecificationDialog';
import ProductOptionManagerDialog from '../options/ProductOptionManagerDialog';
import ProductOptionValueDialog from '../options/ProductOptionValueDialog';
import { generateRandomBarcode } from '../../../../../utils/barcodeGenerator';
import authAPI from '../../../../../api/auth';
import {
  Save as SaveIcon,
  Cancel as CancelIcon,
  Home as HomeIcon,
  Inventory as InventoryIcon,
  Add as AddIcon,
  DeleteOutline as DeleteIcon,
  NavigateNext as NavigateNextIcon,
  Image as ImageIcon,
  AttachMoney as MoneyIcon,
  Star as StarIcon,
  Discount as DiscountIcon,
  Settings as SettingsIcon,
  TrendingUp as TrendingUpIcon,
  Description as DescriptionIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Upload as UploadIcon,
  Public as PublicIcon,
  Lock as LockIcon,
  CheckCircle as CheckCircleIcon,
  AttachMoney as AttachMoneyIcon,
  PhotoCamera as CameraIcon,
  CloudUpload as CloudUploadIcon,
  Videocam as VideocamIcon,
  Print as PrintIcon,
} from '@mui/icons-material';
import {
  FormatBold as FormatBoldIcon,
  FormatItalic as FormatItalicIcon,
  FormatUnderlined as FormatUnderlinedIcon,
  FormatListBulleted as FormatListBulletedIcon,
  FormatListNumbered as FormatListNumberedIcon,
  FormatAlignLeft as FormatAlignLeftIcon,
  FormatAlignCenter as FormatAlignCenterIcon,
  FormatAlignRight as FormatAlignRightIcon,
  FormatColorText as FormatColorTextIcon,
  FormatColorFill as FormatColorFillIcon,
  AttachFile as AttachFileIcon,
  TextIncrease as TextIncreaseIcon,
  TextDecrease as TextDecreaseIcon,
} from '@mui/icons-material';

// Rich Text Editor Component (contenteditable with execCommand)
// تم استبدال المحرر القديم بـ QuillEditor

// TipTap based editor with RTL support
const TiptapEditor = ({ value, onChange, placeholder, label, helperText, language = 'ar' }) => {
  const isRTL = language === 'ar';
  const [textColor, setTextColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffff00');

  // const [attachments, setAttachments] = useState([]); // Removed separate attachments state
  const textColorInputRef = useRef(null);
  const bgColorInputRef = useRef(null);

  const FontSize = Extension.create({
    name: 'fontSize',
    addGlobalAttributes() {
      return [
        {
          types: ['textStyle'],
          attributes: {
            fontSize: {
              default: null,
              renderHTML: (attributes) => {
                if (!attributes.fontSize) return {};
                return { style: `font-size: ${attributes.fontSize}` };
              },
              parseHTML: (element) => ({ fontSize: element.style.fontSize || null }),
            },
          },
        },
      ];
    },
  });

  const AttachmentMark = Mark.create({
    name: 'attachment',
    priority: 1000,
    keepOnSplit: false,
    inclusive: false,
    addAttributes() {
      return {
        href: { default: null },
        target: { default: '_blank' },
        download: { default: null },
        class: { default: null },
      };
    },
    parseHTML() {
      return [{ tag: 'a[download]' }, { tag: 'a[class*="attachment-btn"]' }];
    },
    renderHTML({ HTMLAttributes }) {
      return ['a', HTMLAttributes, 0];
    },
  });

  const editor = useEditor(
    {
      extensions: [
        StarterKit.configure({
          heading: { levels: [1, 2, 3] },
          // تعطيل underline من StarterKit لتجنب التكرار
          underline: false,
        }),
        TiptapImage.configure({
          inline: true,
          allowBase64: true,
        }),
        // Use AttachmentMark for custom buttons to avoid Link extension conflicts
        AttachmentMark,

        Underline,
        TextStyle,
        Color,
        Highlight.configure({ multicolor: true }),
        TextAlign.configure({ types: ['heading', 'paragraph'] }),
        FontSize,
        FontFamily,
      ],
      content: value || '',
      editorProps: {
        attributes: {
          dir: isRTL ? 'rtl' : 'ltr',
          style: `text-align:${isRTL ? 'right' : 'left'}; min-height:150px; outline:none;`,
        },
        // Handle link clicks in editor if openOnClick doesn't work effectively due to duplicates
        handleClickOn: (view, pos, node, nodePos, event, direct) => {
          if (node.type.name === 'link') {
            const href = node.attrs.href;
            if (href?.startsWith('data:')) {
              // Allow default behavior or force open
              return false;
            }
          }
        },
      },
      onUpdate: ({ editor }) => {
        onChange(editor.getHTML());
      },
    },
    [language],
  );

  // Sync editor content when value changes
  useEffect(() => {
    if (editor && value !== undefined && value !== editor.getHTML()) {
      // Only update if content is different to avoid cursor jumping
      // Compare without HTML structure differences if possible, but strict check is simplified
      if (editor.getHTML() !== value) {
        editor.commands.setContent(value);
      }
    }
  }, [value, editor]);

  const onFilesPicked = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const content = event.target.result;
        if (file.type.startsWith('image/')) {
          editor?.chain().focus().setImage({ src: content }).run();
        } else {
          // Professional Attachment Card
          // We use a styled link that looks like a card
          const fileSize = (file.size / 1024).toFixed(1);
          const icon = '📎';
          editor
            .chain()
            .focus()
            .insertContent([
              {
                type: 'paragraph',
                content: [
                  {
                    type: 'text',
                    text: ' ',
                  },
                  {
                    type: 'text',
                    text: `📎 ${file.name} (${(file.size / 1024).toFixed(1)} KB)`,
                    marks: [
                      {
                        type: 'attachment',
                        attrs: {
                          href: content,
                          download: file.name,
                          class: 'attachment-card download-link', // Use a class that signifies it's the whole card/link
                          target: '_blank',
                        },
                      },
                      { type: 'bold' },
                    ],
                  },
                  {
                    type: 'text',
                    text: ' ',
                  },
                ],
              },
            ])
            .run();
        }
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
  };

  return (
    <Box sx={{ width: '100%' }}>
      {label && (
        <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
          {label}
        </Typography>
      )}
      <Paper elevation={1} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <Box
          sx={{
            p: 0.5,
            borderBottom: '1px solid',
            borderColor: 'divider',
            display: 'flex',
            gap: 0.5,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <Tooltip title="غامق">
            <span>
              <IconButton
                size="small"
                onClick={() => editor?.chain().focus().toggleBold().run()}
                disabled={!editor?.can().chain().focus().toggleBold().run()}
                sx={{ bgcolor: editor?.isActive('bold') ? 'action.selected' : 'transparent' }}
              >
                <FormatBoldIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title="ميل">
            <span>
              <IconButton
                size="small"
                onClick={() => editor?.chain().focus().toggleItalic().run()}
                disabled={!editor?.can().chain().focus().toggleItalic().run()}
                sx={{ bgcolor: editor?.isActive('italic') ? 'action.selected' : 'transparent' }}
              >
                <FormatItalicIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <Tooltip title="تسطير">
            <span>
              <IconButton
                size="small"
                onClick={() => editor?.chain().focus().toggleUnderline().run()}
                disabled={!editor?.can().chain().focus().toggleUnderline().run()}
                sx={{ bgcolor: editor?.isActive('underline') ? 'action.selected' : 'transparent' }}
              >
                <FormatUnderlinedIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
          <Tooltip title="نوع الخط">
            <Select
              size="small"
              value={editor?.getAttributes('textStyle').fontFamily || ''}
              onChange={(e) => editor?.chain().focus().setFontFamily(e.target.value).run()}
              displayEmpty
              inputProps={{ 'aria-label': 'Font Family' }}
              sx={{
                width: 120,
                height: 30,
                mr: 0.5,
                '& .MuiSelect-select': { py: 0, px: 1, fontSize: '0.875rem' },
              }}
            >
              <MenuItem value="" disabled>
                الخط
              </MenuItem>
              <MenuItem value="Inter, sans-serif" style={{ fontFamily: 'Inter, sans-serif' }}>
                Inter
              </MenuItem>
              <MenuItem value="Arial, sans-serif" style={{ fontFamily: 'Arial, sans-serif' }}>
                Arial
              </MenuItem>
              <MenuItem
                value="Courier New, monospace"
                style={{ fontFamily: 'Courier New, monospace' }}
              >
                Courier New
              </MenuItem>
              <MenuItem value="Georgia, serif" style={{ fontFamily: 'Georgia, serif' }}>
                Georgia
              </MenuItem>
              <MenuItem
                value="Times New Roman, serif"
                style={{ fontFamily: 'Times New Roman, serif' }}
              >
                Times New Roman
              </MenuItem>
              <MenuItem value="Verdana, sans-serif" style={{ fontFamily: 'Verdana, sans-serif' }}>
                Verdana
              </MenuItem>
              <MenuItem value="Cairo, sans-serif" style={{ fontFamily: 'Cairo, sans-serif' }}>
                Cairo
              </MenuItem>
              <MenuItem value="Roboto, sans-serif" style={{ fontFamily: 'Roboto, sans-serif' }}>
                Roboto
              </MenuItem>
            </Select>
          </Tooltip>
          <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
          <Tooltip title="تكبير النص">
            <IconButton
              size="small"
              onClick={() => {
                const current =
                  parseInt(
                    (editor?.getAttributes('textStyle')?.fontSize || '16px').replace('px', ''),
                  ) || 16;
                const sizes = [12, 14, 16, 18, 20, 24, 28, 32, 36];
                const idx = Math.max(
                  0,
                  sizes.findIndex((s) => s >= current),
                );
                const next = sizes[Math.min(sizes.length - 1, idx + 1)];
                editor
                  ?.chain()
                  .focus()
                  .setMark('textStyle', { fontSize: `${next}px` })
                  .run();
              }}
            >
              <TextIncreaseIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="تصغير النص">
            <IconButton
              size="small"
              onClick={() => {
                const current =
                  parseInt(
                    (editor?.getAttributes('textStyle')?.fontSize || '16px').replace('px', ''),
                  ) || 16;
                const sizes = [12, 14, 16, 18, 20, 24, 28, 32, 36];
                const idx = Math.max(
                  0,
                  sizes.findIndex((s) => s >= current),
                );
                const prev = sizes[Math.max(0, idx - 1)];
                editor
                  ?.chain()
                  .focus()
                  .setMark('textStyle', { fontSize: `${prev}px` })
                  .run();
              }}
            >
              <TextDecreaseIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
          <Tooltip title="قائمة نقطية">
            <IconButton
              size="small"
              onClick={() => editor?.chain().focus().toggleBulletList().run()}
              sx={{ bgcolor: editor?.isActive('bulletList') ? 'action.selected' : 'transparent' }}
            >
              <FormatListBulletedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="قائمة رقمية">
            <IconButton
              size="small"
              onClick={() => editor?.chain().focus().toggleOrderedList().run()}
              sx={{ bgcolor: editor?.isActive('orderedList') ? 'action.selected' : 'transparent' }}
            >
              <FormatListNumberedIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
          <Tooltip title="محاذاة لليمين">
            <IconButton
              size="small"
              onClick={() => editor?.chain().focus().setTextAlign('right').run()}
              sx={{
                bgcolor: editor?.isActive({ textAlign: 'right' })
                  ? 'action.selected'
                  : 'transparent',
              }}
            >
              <FormatAlignRightIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="توسيط">
            <IconButton
              size="small"
              onClick={() => editor?.chain().focus().setTextAlign('center').run()}
              sx={{
                bgcolor: editor?.isActive({ textAlign: 'center' })
                  ? 'action.selected'
                  : 'transparent',
              }}
            >
              <FormatAlignCenterIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="محاذاة لليسار">
            <IconButton
              size="small"
              onClick={() => editor?.chain().focus().setTextAlign('left').run()}
              sx={{
                bgcolor: editor?.isActive({ textAlign: 'left' })
                  ? 'action.selected'
                  : 'transparent',
              }}
            >
              <FormatAlignLeftIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
          <input
            ref={textColorInputRef}
            hidden
            type="color"
            value={textColor}
            onChange={(e) => {
              setTextColor(e.target.value);
              editor?.chain().focus().setColor(e.target.value).run();
            }}
          />
          <Tooltip title="لون النص">
            <IconButton size="small" onClick={() => textColorInputRef.current?.click()}>
              <FormatColorTextIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <input
            ref={bgColorInputRef}
            hidden
            type="color"
            value={bgColor}
            onChange={(e) => {
              setBgColor(e.target.value);
              editor?.chain().focus().toggleHighlight({ color: e.target.value }).run();
            }}
          />
          <Tooltip title="لون الخلفية">
            <IconButton size="small" onClick={() => bgColorInputRef.current?.click()}>
              <FormatColorFillIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
          <Tooltip title="مسح التنسيق">
            <IconButton size="small" onClick={() => editor?.chain().focus().unsetAllMarks().run()}>
              ✨
            </IconButton>
          </Tooltip>
          <Divider orientation="vertical" flexItem sx={{ mx: 0.5 }} />
          <Tooltip title="إرفاق ملف">
            <IconButton size="small" component="label">
              <AttachFileIcon fontSize="small" />
              <input hidden type="file" multiple onChange={onFilesPicked} />
            </IconButton>
          </Tooltip>
        </Box>
        <Box sx={{ px: 1, pt: 1, pb: 1.5 }}>
          {!value && !editor?.getText() && placeholder && (
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ position: 'absolute', opacity: 0.6 }}
            >
              {placeholder}
            </Typography>
          )}
          <EditorContent editor={editor} />
        </Box>
      </Paper>

      {helperText && (
        <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
          {helperText}
        </Typography>
      )}
    </Box>
  );
};

const ProductCreate = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // للحصول على معرف المنتج في حالة التعديل
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [activeTab, setActiveTab] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('ar');
  const [languageTabs, setLanguageTabs] = useState(['en']);
  const [openDepartmentDialog, setOpenDepartmentDialog] = useState(false);
  const [departmentDialogMode, setDepartmentDialogMode] = useState('main'); // 'main' or 'sub'
  const [departmentsRefreshKey, setDepartmentsRefreshKey] = useState(0);
  const [openBrandDialog, setOpenBrandDialog] = useState(false);
  const [brandsRefreshKey, setBrandsRefreshKey] = useState(0);
  const [openStoreTypeDialog, setOpenStoreTypeDialog] = useState(false);
  const [storeTypesRefreshKey, setStoreTypesRefreshKey] = useState(0);
  const [openProductOptionDialog, setOpenProductOptionDialog] = useState(false);
  const [productOptionsRefreshKey, setProductOptionsRefreshKey] = useState(0);
  const [availableProductOptions, setAvailableProductOptions] = useState([]);
  const [selectedOptionId, setSelectedOptionId] = useState('');
  const [openValueDialog, setOpenValueDialog] = useState(false);
  const [selectedOptionForValue, setSelectedOptionForValue] = useState(null);
  const [openSpecDialog, setOpenSpecDialog] = useState(false);

  // State للعلامات التجارية والأقسام وأنواع المتاجر لضمان التحديث التلقائي
  const [brandsList, setBrandsList] = useState([]);
  const [departmentsList, setDepartmentsList] = useState([]);
  const [storeTypesList, setStoreTypesList] = useState([]);
  const [availableSpecifications, setAvailableSpecifications] = useState([]);

  // Stats data
  const productStats = [
    {
      title: 'المنتجات الكلية',
      value: '1,247',
      color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      icon: InventoryIcon,
      change: '+12',
    },
    {
      title: 'المنتجات النشطة',
      value: '1,156',
      color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
      icon: CheckCircleIcon,
      change: '92.7%',
    },
    {
      title: 'الإيرادات الكلية',
      value: '45,678 ر.س',
      color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
      icon: AttachMoneyIcon,
      change: '+8.2%',
    },
    {
      title: 'التقييم المتوسط',
      value: '4.3',
      color: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
      icon: StarIcon,
      change: 'ممتاز',
    },
  ];

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setSnackbar({ open: true, message: 'تم تحديث البيانات بنجاح', severity: 'success' });
    }, 1000);
  };

  const [formData, setFormData] = useState({
    // Basic Information
    name: {
      en: '',
      ar: '',
    },
    sku: '',
    barcode: '',
    description: {
      en: '',
      ar: '',
    },
    shortDescription: {
      en: '',
      ar: '',
    },
    storeType: '', // نوع المتجر
    mainCategory: '',
    subCategory: '',
    brand: '',
    model: '',

    // Pricing
    cost: '', // سعر التكلفة (سعر الشراء) - من ERP
    wholesalePrice: '', // الجملة (الحد الأدنى للبيع) - من ERP
    wholesalePriceIncludesTax: false, // سعر الجملة شامل الضريبة
    wholesaleTaxRate: '', // نسبة الضريبة على سعر الجملة
    storeCostPrice: '', // سعر تكلفة المتجر (سعر اقتراح البيع) - يظهر في الرئيسي
    branchPrice: '', // سعر بيع المتجر الفرعي - يظهر في الفرعي
    comparePrice: '',
    discount: '',
    discountType: 'percentage', // percentage or fixed
    discountStartDate: '',
    discountEndDate: '',

    // Inventory
    stock: '',
    minStock: '',
    maxStock: '',
    mainStoreStock: '',
    suppliersStock: '',
    weight: '',
    dimensions: { length: '', width: '', height: '' },
    unit: 'piece', // piece, kg, liter, etc.

    // Status & Visibility
    enabled: true, // تمكين/تعطيل المنتج
    availability: 'available', // available, unavailable
    productStatus: 'available', // new, just_arrived, available, best_selling, most_requested (for available)
    unavailableReason: '1-7_days', // unavailable, 1-3_days, 1-7_days, 1-15_days, pre_order, disabled (for unavailable)
    digital: false,
    downloadable: false,
    requiresShipping: true,
    featured: false,

    // SEO & Marketing
    seoTitle: {
      en: '',
      ar: '',
    },
    seoDescription: {
      en: '',
      ar: '',
    },
    seoKeywords: '', // كلمات SEO
    metaKeywords: '',
    metaTagKeywords: '', // كلمات الميتا تاج
    metaTags: [],
    tags: [],
    keywords: [],

    // Stores & Availability
    availableStores: [],
    storeSpecificPricing: {},
    storeSpecificStock: {},

    // Product Specifications
    specifications: [],
    productOptions: [], // خيارات المنتج من OptionsManager

    // Customer Categories
    customerCategories: {
      retail: {
        enabled: false,
        price: '',
      },
      wholesale: {
        enabled: false,
        price: '',
      },
    },

    warranty: '',
    warrantyPeriod: '',
    warrantyType: '',

    // Image Properties
    imageProperties: {
      required: false, // إجبارية أو اختيارية
      minImages: 1, // الحد الأدنى للصور
      maxImages: 10, // الحد الأقصى للصور
      allowedFormats: ['jpg', 'jpeg', 'png', 'webp'], // الصيغ المسموحة
      maxFileSize: 20, // الحد الأقصى لحجم الملف (MB)
      seoEnabled: false, // تفعيل SEO للصور
    },

    // Offers & Promotions
    specialOffers: [],
    bundleOffers: [],
    crossSellProducts: [],
    upSellProducts: [],

    // Rewards & Loyalty
    rewardPoints: 0,
    loyaltyProgram: false,
    loyaltyMultiplier: 1,

    // Images & Media (URLs)
    mainImage: '', // الصورة الأساسية للمنتج (base64 أو URL)
    images: [], // Array of image URLs
    videos: [], // Array of video URLs (YouTube, Vimeo, etc.)
    documents: [],

    // Shipping & Delivery
    shippingClass: '',
    shippingWeight: '',
    shippingDimensions: { length: '', width: '', height: '' },
    freeShipping: false,
    shippingCost: '',

    // Tax & Compliance
    taxClass: '',
    taxRate: '',
    taxable: true,

    // Advanced Settings
    requiresApproval: false,
    approvalStatus: 'pending',
    customFields: [],
    variants: [],
    attributes: [],
  });

  const handleInputChange = (field) => (event) => {
    setFormData((prev) => {
      const newData = {
        ...prev,
        [field]: event.target.value,
      };
      // إذا تم تغيير القسم الرئيسي، يجب تفريغ القسم الفرعي
      if (field === 'mainCategory') {
        newData.subCategory = '';
      }
      return newData;
    });
  };

  const handleMainImageUpload = (file) => {
    // التحقق من نوع الملف
    if (!file.type.startsWith('image/')) {
      setSnackbar({
        open: true,
        message: 'يرجى اختيار ملف صورة صحيح',
        severity: 'error',
      });
      return;
    }

    // قراءة الملف وتحويله إلى base64 مباشرة بدون ضغط
    const reader = new FileReader();
    reader.onload = (e) => {
      // استخدام النتيجة مباشرة (base64)
      setFormData((prev) => ({
        ...prev,
        mainImage: e.target.result,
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

  const handleGalleryImageUpload = (files) => {
    if (!files || files.length === 0) return;

    const validFiles = Array.from(files).filter((file) => {
      if (!file.type.startsWith('image/')) return false;
      return true;
    });

    if (validFiles.length === 0) {
      setSnackbar({
        open: true,
        message: 'لم يتم اختيار ملفات صور صالحة',
        severity: 'error',
      });
      return;
    }

    // دالة مساعدة لمعالجة صورة واحدة وإرجاع Promise
    const processImage = (file) => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          // استخدام النتيجة مباشرة (base64)
          resolve(e.target.result);
        };
        reader.onerror = () => reject('Error reading file');
        reader.readAsDataURL(file);
      });
    };

    // معالجة جميع الصور
    Promise.all(validFiles.map((file) => processImage(file)))
      .then((processedImages) => {
        setFormData((prev) => ({
          ...prev,
          images: [...prev.images, ...processedImages],
        }));
        setSnackbar({
          open: true,
          message: `تم إضافة ${processedImages.length} صورة بنجاح`,
          severity: 'success',
        });
      })
      .catch((error) => {
        console.error('Error processing images:', error);
        setSnackbar({
          open: true,
          message: 'حدث خطأ أثناء معالجة بعض الصور',
          severity: 'error',
        });
      });
  };

  // حفظ حالة النموذج في localStorage عند فتح dialog
  useEffect(() => {
    if (openDepartmentDialog || openBrandDialog || openStoreTypeDialog) {
      localStorage.setItem('productFormData', JSON.stringify(formData));
    }
  }, [openDepartmentDialog, openBrandDialog, openStoreTypeDialog, formData]);

  // تحميل الأقسام من API عند التحميل
  useEffect(() => {
    const loadDepartments = async () => {
      try {
        const response = await departmentsAPI.getAll();
        let departments = [];
        if (Array.isArray(response)) {
          departments = response;
        } else if (response.success && response.data) {
          departments = Array.isArray(response.data) ? response.data : response.data.data || [];
        } else if (response.data && Array.isArray(response.data)) {
          departments = response.data;
        }
        setDepartmentsList(departments);
      } catch (error) {
        console.error('Error loading departments:', error);
        setDepartmentsList([]);
      }
    };

    loadDepartments();
  }, []);

  // تنظيف القيم غير الصالحة في formData بعد تحميل أنواع المتاجر
  useEffect(() => {
    setFormData((prev) => {
      let updated = { ...prev };
      let changed = false;

      // إذا كانت القائمة فارغة وكان هناك storeType، تنظيفه
      if (storeTypesList.length === 0 && prev.storeType) {
        updated.storeType = '';
        updated.mainCategory = '';
        updated.subCategory = '';
        changed = true;
      }
      // إذا كانت القائمة محملة وكان هناك storeType، التحقق من وجوده
      else if (storeTypesList.length > 0 && prev.storeType) {
        const exists = storeTypesList.some(
          (st) =>
            st.code === prev.storeType ||
            st.id === parseInt(prev.storeType) ||
            String(st.id) === prev.storeType,
        );
        if (!exists) {
          updated.storeType = '';
          updated.mainCategory = ''; // تنظيف mainCategory أيضاً
          updated.subCategory = ''; // تنظيف subCategory أيضاً
          changed = true;
        }
      }

      return changed ? updated : prev;
    });
  }, [storeTypesList]);

  // تنظيف القيم غير الصالحة في formData بعد تحميل الأقسام
  useEffect(() => {
    if (departmentsList.length > 0 && storeTypesList.length > 0) {
      setFormData((prev) => {
        let updated = { ...prev };
        let changed = false;

        // التحقق من mainCategory - يجب أن يكون موجوداً في القائمة المصفاة حسب storeType
        if (prev.mainCategory && prev.storeType) {
          // البحث عن storeType ID من code
          const storeTypeObj = storeTypesList.find(
            (st) => st.code === prev.storeType || st.id === parseInt(prev.storeType),
          );
          const storeTypeId = storeTypeObj?.id;

          // تصفية الأقسام الرئيسية حسب store_type_id
          const mainDepts = departmentsList.filter(
            (dept) =>
              (dept.type === 'main' || !dept.parent_id) &&
              (storeTypeId ? dept.store_type_id === storeTypeId : true) &&
              dept.enabled !== false,
          );

          const mainDeptId = parseInt(prev.mainCategory);
          const exists = mainDepts.some(
            (dept) => dept.id === mainDeptId || dept.id === parseInt(prev.mainCategory),
          );

          if (!exists) {
            updated.mainCategory = '';
            updated.subCategory = ''; // تنظيف subCategory أيضاً
            changed = true;
          }
        } else if (prev.mainCategory && !prev.storeType) {
          // إذا لم يكن هناك storeType، تنظيف mainCategory
          updated.mainCategory = '';
          updated.subCategory = '';
          changed = true;
        }

        // التحقق من subCategory
        if (prev.subCategory && prev.mainCategory) {
          const mainDeptId = parseInt(prev.mainCategory);
          const subDeptId = parseInt(prev.subCategory);
          const subDepts = departmentsList.filter(
            (dept) =>
              dept.type === 'sub' && dept.parent_id === mainDeptId && dept.enabled !== false,
          );
          const exists = subDepts.some(
            (dept) => dept.id === subDeptId || dept.id === parseInt(prev.subCategory),
          );
          if (!exists) {
            updated.subCategory = '';
            changed = true;
          }
        }

        return changed ? updated : prev;
      });
    } else if (departmentsList.length === 0) {
      // إذا كانت القائمة فارغة، تنظيف جميع القيم
      setFormData((prev) => {
        if (prev.mainCategory || prev.subCategory) {
          return { ...prev, mainCategory: '', subCategory: '' };
        }
        return prev;
      });
    }
  }, [departmentsList, storeTypesList]);

  // الاستماع لتحديثات الأقسام
  useEffect(() => {
    const handleDepartmentsUpdate = async (event) => {
      try {
        // تحديث القوائم من API
        const response = await departmentsAPI.getAll();
        let departments = [];
        if (Array.isArray(response)) {
          departments = response;
        } else if (response.success && response.data) {
          departments = Array.isArray(response.data) ? response.data : response.data.data || [];
        } else if (response.data && Array.isArray(response.data)) {
          departments = response.data;
        }
        setDepartmentsList(departments);
        setDepartmentsRefreshKey((prev) => prev + 1);
      } catch (error) {
        console.error('Error updating departments:', error);
      }
    };

    try {
      window.addEventListener('departmentsUpdated', handleDepartmentsUpdate);
    } catch (error) {
      console.error('Error adding departmentsUpdated listener:', error);
    }

    return () => {
      try {
        window.removeEventListener('departmentsUpdated', handleDepartmentsUpdate);
      } catch (error) {
        console.error('Error removing departmentsUpdated listener:', error);
      }
    };
  }, []);

  // تحميل العلامات التجارية من API عند التحميل
  useEffect(() => {
    const loadBrands = async () => {
      try {
        const response = await brandsAPI.getAll();
        let brands = [];
        if (Array.isArray(response)) {
          brands = response;
        } else if (response.success && response.data) {
          brands = Array.isArray(response.data) ? response.data : response.data.data || [];
        } else if (response.data && Array.isArray(response.data)) {
          brands = response.data;
        }
        setBrandsList(brands);
      } catch (error) {
        console.error('Error loading brands:', error);
        setBrandsList([]);
      }
    };

    loadBrands();
  }, []);

  // تنظيف القيم غير الصالحة في formData بعد تحميل العلامات التجارية
  useEffect(() => {
    if (brandsList.length > 0) {
      setFormData((prev) => {
        if (prev.brand) {
          const exists = brandsList.some(
            (brand) => brand.id === parseInt(prev.brand) || brand.id === prev.brand,
          );
          if (!exists) {
            return { ...prev, brand: '' };
          }
        }
        return prev;
      });
    }
  }, [brandsList]);

  // الاستماع لتحديثات العلامات التجارية
  useEffect(() => {
    const handleBrandsUpdate = async (event) => {
      try {
        // تحديث القوائم من API
        const response = await brandsAPI.getAll();
        if (response.success && response.data) {
          const brands = Array.isArray(response.data) ? response.data : response.data.data || [];
          setBrandsList(brands);
          setBrandsRefreshKey((prev) => prev + 1);
        }
      } catch (error) {
        console.error('Error updating brands:', error);
      }
    };

    try {
      window.addEventListener('brandsUpdated', handleBrandsUpdate);
    } catch (error) {
      console.error('Error adding brandsUpdated listener:', error);
    }

    return () => {
      try {
        window.removeEventListener('brandsUpdated', handleBrandsUpdate);
      } catch (error) {
        console.error('Error removing brandsUpdated listener:', error);
      }
    };
  }, []);

  // تحميل أنواع المتاجر من API عند التحميل
  useEffect(() => {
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
      } catch (error) {
        console.error('Error loading store types:', error);
        setStoreTypesList([]);
      }
    };

    loadStoreTypes();
  }, []);

  // تنظيف القيم غير الصالحة في formData بعد تحميل أنواع المتاجر
  useEffect(() => {
    if (storeTypesList.length > 0) {
      setFormData((prev) => {
        if (prev.storeType) {
          const exists = storeTypesList.some(
            (st) =>
              st.code === prev.storeType ||
              st.id === parseInt(prev.storeType) ||
              String(st.id) === prev.storeType,
          );
          if (!exists) {
            return { ...prev, storeType: '', mainCategory: '', subCategory: '' };
          }
        }
        return prev;
      });
    }
  }, [storeTypesList]);

  // الاستماع لتحديثات أنواع المتاجر
  useEffect(() => {
    const handleStoreTypesUpdate = async () => {
      try {
        const response = await storeTypesAPI.getActive();
        if (response.success && response.data) {
          const storeTypes = Array.isArray(response.data)
            ? response.data
            : response.data.data || [];
          setStoreTypesList(storeTypes);
          setStoreTypesRefreshKey((prev) => prev + 1);
        }
      } catch (error) {
        console.error('Error updating store types:', error);
      }
    };

    try {
      window.addEventListener('storeTypesUpdated', handleStoreTypesUpdate);
    } catch (error) {
      console.error('Error adding storeTypesUpdated listener:', error);
    }

    return () => {
      try {
        window.removeEventListener('storeTypesUpdated', handleStoreTypesUpdate);
      } catch (error) {
        console.error('Error removing storeTypesUpdated listener:', error);
      }
    };
  }, []);

  // Load specifications
  useEffect(() => {
    const loadSpecifications = async () => {
      try {
        const response = await specificationsAPI.getAll({ status: 'active', per_page: 1000 });
        if (response && response.data) {
          // Fix for data handling: response.data is the array
          setAvailableSpecifications(response.data);
        }
      } catch (error) {
        console.error('Error loading specifications:', error);
      }
    };
    loadSpecifications();
  }, []);

  // تحميل خيارات المنتج من API
  const loadProductOptions = async () => {
    try {
      const response = await optionsAPI.getAll({ status: 'active', per_page: 100 });
      if (response && response.success && response.data) {
        // API returns paginated data in response.data.data
        const options = response.data.data || [];
        setAvailableProductOptions(options);
      }
    } catch (error) {
      console.error('Error loading product options:', error);
    }
  };

  // تحميل خيارات المنتج المتاحة
  useEffect(() => {
    /* 
    // Removed inner definition to allow access from outside
    const loadProductOptions = async () => { ... } 
    */

    loadProductOptions();

    // الاستماع لتحديثات خيارات المنتج
    const handleProductOptionsUpdate = (event) => {
      try {
        loadProductOptions();
        setProductOptionsRefreshKey((prev) => prev + 1);
      } catch (error) {
        console.error('Error in handleProductOptionsUpdate:', error);
      }
    };

    try {
      window.addEventListener('productOptionsUpdated', handleProductOptionsUpdate);
    } catch (error) {
      console.error('Error adding productOptionsUpdated listener:', error);
    }

    return () => {
      try {
        window.removeEventListener('productOptionsUpdated', handleProductOptionsUpdate);
      } catch (error) {
        console.error('Error removing productOptionsUpdated listener:', error);
      }
    };
  }, []);

  // تحميل بيانات المنتج من API عند التعديل
  useEffect(() => {
    const loadProductData = async () => {
      if (id) {
        // إذا كان هناك id، تحميل بيانات المنتج من API للتعديل
        try {
          setLoading(true);
          const response = await productsAPI.getById(id);

          if (response.success && response.data) {
            const product = response.data;

            // معالجة الصورة الأساسية - قد تكون string أو null
            let mainImageValue = '';
            if (product.main_image) {
              // إذا كانت الصورة string (base64 أو URL)، استخدمها مباشرة
              if (typeof product.main_image === 'string') {
                mainImageValue = product.main_image;
              } else if (typeof product.main_image === 'object' && product.main_image.url) {
                // إذا كانت الصورة كائن يحتوي على url
                mainImageValue = product.main_image.url;
              }
            }

            // معالجة الصور الإضافية
            let imagesValue = [];
            if (product.images) {
              if (Array.isArray(product.images)) {
                imagesValue = product.images.map((img) => {
                  if (typeof img === 'string') return img;
                  if (typeof img === 'object' && img.url) return img.url;
                  return img;
                });
              }
            }

            // تحويل البيانات من API إلى الشكل المتوقع في formData
            setFormData({
              // Basic Information
              // Basic Information
              name: {
                ar: product.name?.ar || '',
                en: product.name?.en || '',
              },
              sku: product.sku || '',
              barcode: product.barcode || '',
              description: {
                ar: product.description?.ar || '',
                en: product.description?.en || '',
              },
              shortDescription: {
                ar: product.short_description?.ar || '',
                en: product.short_description?.en || '',
              },
              storeType: product.store_type?.code || product.store_type_id || '',
              mainCategory: product.main_category?.id || product.main_category_id || '',
              otherCategories: product.other_categories
                ? product.other_categories.map((c) => String(c.id || c))
                : [],
              subCategory: product.sub_category?.id || product.sub_category_id || '',
              brand: product.brand?.id || product.brand_id || '',
              model: product.model || '',

              // Pricing
              cost: product.cost || '',
              wholesalePrice: product.wholesale_price || '',
              wholesalePriceIncludesTax: product.wholesale_price_includes_tax || false,
              wholesaleTaxRate: product.wholesale_tax_rate || '',
              storeCostPrice: product.store_cost_price || '',
              branchPrice: product.branch_price || '',
              comparePrice: product.compare_price || '',
              discount: product.discount || '',
              discountType: product.discount_type || 'percentage',
              discountStartDate: product.discount_start_date || '',
              discountEndDate: product.discount_end_date || '',

              // Inventory
              stock: product.stock || '',
              minStock: product.min_stock || '',
              maxStock: product.max_stock || '',
              mainStoreStock: product.main_store_stock || '',
              suppliersStock: product.suppliers_stock || '',
              weight: product.weight || '',
              dimensions: {
                length: product.dimensions?.length || '',
                width: product.dimensions?.width || '',
                height: product.dimensions?.height || '',
              },
              unit: product.unit || 'piece',

              // Status & Visibility
              enabled: product.enabled !== undefined ? product.enabled : true,
              availability: product.availability || 'available',
              productStatus: product.product_status || 'available',
              unavailableReason: product.unavailable_reason || '1-7_days',
              digital: product.digital || false,
              downloadable: product.downloadable || false,
              requiresShipping:
                product.requires_shipping !== undefined ? product.requires_shipping : true,
              featured: product.featured || false,

              // SEO & Marketing
              seoTitle: {
                ar: product.seo_title?.ar || '',
                en: product.seo_title?.en || '',
              },
              seoDescription: {
                ar: product.seo_description?.ar || '',
                en: product.seo_description?.en || '',
              },
              seoKeywords: product.seo_keywords || '',
              metaKeywords: product.meta_keywords || '',
              metaTagKeywords: product.meta_tag_keywords || '',
              metaTags: product.meta_tags || [],
              tags: product.tags || [],
              keywords: product.keywords || [],

              // Stores & Availability
              availableStores: product.available_stores || [],
              storeSpecificPricing: product.store_specific_pricing || {},

              // Product Specifications
              specifications: (product.specifications || []).map((spec) => ({
                name:
                  typeof spec.name === 'string'
                    ? { ar: spec.name, en: spec.name }
                    : { ar: spec.name?.ar || '', en: spec.name?.en || '' },
                value:
                  typeof spec.value === 'string'
                    ? { ar: spec.value, en: spec.value }
                    : { ar: spec.value?.ar || '', en: spec.value?.en || '' },
              })),
              productOptions: product.product_options || [],
              attributes: product.attributes || [],
              variants: product.variants || [],

              // Images & Media
              mainImage: mainImageValue,
              images: imagesValue,
              videos: product.videos || [],
              documents: product.documents || [],

              // Shipping
              shippingClass: product.shipping_class || '',
              shippingWeight: product.shipping_weight || '',
              shippingDimensions: {
                length: product.shipping_dimensions?.length || '',
                width: product.shipping_dimensions?.width || '',
                height: product.shipping_dimensions?.height || '',
              },
              freeShipping: product.free_shipping || false,
              shippingCost: product.shipping_cost || '',

              // Tax
              taxClass: product.tax_class || '',
              taxRate: product.tax_rate || '',
              taxable: product.taxable !== undefined ? product.taxable : true,

              // Approval
              requiresApproval: product.requires_approval || false,
              approvalStatus: product.approval_status || 'pending',

              // Custom Fields
              // Custom Fields
              customFields: product.custom_fields || [],

              // Offers & Cross-sell
              // Offers & Cross-sell
              specialOffers: product.special_offers || [],
              bundleOffers: product.bundle_offers || [],
              crossSellProducts: product.cross_sell_products || [],
              upSellProducts: product.up_sell_products || [],

              // Loyalty
              rewardPoints: product.reward_points || 0,
              loyaltyProgram: product.loyalty_program || false,
              loyaltyMultiplier: product.loyalty_multiplier || 1,

              // Warranty
              // Warranty
              warranty: product.warranty || '',
              warrantyPeriod: product.warranty_period || '',
              warrantyType: product.warranty_type || 'none',

              // Customer Categories
              customerCategories: product.customer_categories || {
                retail: { enabled: false, price: '' },
                wholesale: { enabled: false, price: '' },
              },

              // Image Properties
              imageProperties: product.image_properties || {
                required: false,
                minImages: 1,
                maxImages: 10,
                allowedFormats: ['jpg', 'jpeg', 'png', 'webp'],
                maxFileSize: 20,
                seoEnabled: false,
              },

              // Status
              status: product.status || 'active',
            });
          } else {
            setSnackbar({
              open: true,
              message: 'فشل تحميل بيانات المنتج',
              severity: 'error',
            });
          }
        } catch (error) {
          console.error('Error loading product:', error);
          setSnackbar({
            open: true,
            message: error.message || 'حدث خطأ أثناء تحميل بيانات المنتج',
            severity: 'error',
          });
        } finally {
          setLoading(false);
        }
      } else {
        // للمنتجات الجديدة، استرجع البيانات المحفوظة من localStorage
        const savedData = localStorage.getItem('productFormDraft');
        if (savedData) {
          try {
            const parsedData = JSON.parse(savedData);
            // التحقق من أن البيانات صحيحة قبل تعيينها
            if (parsedData && typeof parsedData === 'object') {
              setFormData((prev) => ({ ...prev, ...parsedData }));
            }
          } catch (error) {
            console.error('Error restoring form data:', error);
          }
        }
      }
    };

    loadProductData();
  }, [id]); // عند تحميل الصفحة أو تغيير id

  // استعادة حالة النموذج من localStorage عند إغلاق dialog
  // Auto-calculate global stock from product options
  // Auto-calculate global stock from product options - REPLACED: Commented out to allow manual stock entry
  /*
  useEffect(() => {
    if (formData.productOptions && formData.productOptions.length > 0) {
      let totalMainStock = 0;
      let totalSuppliersStock = 0;
      let hasQuantities = false;

      formData.productOptions.forEach((option) => {
        if (option.values && option.values.length > 0) {
          option.values.forEach((val) => {
            totalMainStock += parseInt(val.mainStoreQuantity) || 0;
            totalSuppliersStock += parseInt(val.suppliersQuantity) || 0;
            hasQuantities = true;
          });
        }
      });

      if (hasQuantities) {
        setFormData((prev) => {
          // Only update if values changed to avoid infinite loops
          const newMain = totalMainStock;
          const newSuppliers = totalSuppliersStock;
          const newTotal = newMain + newSuppliers;

          if (
            prev.mainStoreStock !== newMain ||
            prev.suppliersStock !== newSuppliers ||
            prev.stock !== newTotal
          ) {
            return {
              ...prev,
              mainStoreStock: newMain,
              suppliersStock: newSuppliers,
              stock: newTotal,
            };
          }
          return prev;
        });
      }
    }
  }, [formData.productOptions]);
  */

  const handleDepartmentDialogClose = () => {
    // استعادة البيانات المحفوظة إذا لم يتم إضافة قسم
    const savedData = localStorage.getItem('productFormData');
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        setFormData((prev) => ({ ...prev, ...parsedData }));
        localStorage.removeItem('productFormData');
      } catch (error) {
        console.error('Error restoring form data:', error);
      }
    }
    setOpenDepartmentDialog(false);
  };

  // استعادة حالة النموذج من localStorage عند إغلاق brand dialog
  const handleBrandDialogClose = () => {
    // استعادة البيانات المحفوظة إذا لم يتم إضافة علامة تجارية
    const savedData = localStorage.getItem('productFormData');
    if (savedData) {
      try {
        const parsedData = JSON.parse(savedData);
        setFormData((prev) => ({ ...prev, ...parsedData }));
        localStorage.removeItem('productFormData');
      } catch (error) {
        console.error('Error restoring form data:', error);
      }
    }
    setOpenBrandDialog(false);
  };

  // عند إضافة نوع متجر جديد، تحديث القوائم واختيار نوع المتجر الجديد
  const handleStoreTypeAdded = async (newStoreType) => {
    // تحديث القوائم من API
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
      setStoreTypesRefreshKey((prev) => prev + 1);
    } catch (error) {
      console.error('Error loading store types:', error);
      setStoreTypesList([]);
    }

    // اختيار نوع المتجر الجديد تلقائياً (استخدام id بدلاً من code)
    if (newStoreType.id) {
      setFormData((prev) => ({
        ...prev,
        storeType: String(newStoreType.id),
        mainCategory: '', // تفريغ الأقسام عند تغيير نوع المتجر
        subCategory: '',
      }));
    }

    setOpenStoreTypeDialog(false);
    setSnackbar({
      open: true,
      message: `تم إضافة نوع المتجر "${
        newStoreType.name || newStoreType.nameEn || newStoreType.name_en
      }" واختياره تلقائياً`,
      severity: 'success',
    });
  };

  // عند إضافة علامة تجارية جديدة، تحديث القوائم واختيار العلامة التجارية الجديدة
  const handleBrandAdded = async (newBrand) => {
    // تحديث القوائم من API
    try {
      const response = await brandsAPI.getAll();
      let brands = [];
      if (Array.isArray(response)) {
        brands = response;
      } else if (response.success && response.data) {
        brands = Array.isArray(response.data) ? response.data : response.data.data || [];
      } else if (response.data && Array.isArray(response.data)) {
        brands = response.data;
      }
      setBrandsList(brands);
      setBrandsRefreshKey((prev) => prev + 1);
    } catch (error) {
      console.error('Error loading brands:', error);
      setBrandsList([]);
    }

    // اختيار العلامة التجارية الجديدة تلقائياً
    if (newBrand.id) {
      setFormData((prev) => ({
        ...prev,
        brand: newBrand.id.toString(),
      }));
    }

    setOpenBrandDialog(false);
    setSnackbar({
      open: true,
      message: `تم إضافة العلامة التجارية "${
        newBrand.name || newBrand.nameEn || newBrand.name_en
      }" واختيارها تلقائياً`,
      severity: 'success',
    });
  };

  // Handlers for Stock calculation
  const handleMainStoreStockChange = (e) => {
    const value = e.target.value;
    const numValue = parseInt(value) || 0;
    const suppliers = parseInt(formData.suppliersStock) || 0;

    setFormData((prev) => ({
      ...prev,
      mainStoreStock: value,
      stock: numValue + suppliers,
    }));
  };

  const handleSuppliersStockChange = (e) => {
    const value = e.target.value;
    const numValue = parseInt(value) || 0;
    const main = parseInt(formData.mainStoreStock) || 0;

    setFormData((prev) => ({
      ...prev,
      suppliersStock: value,
      stock: main + numValue,
    }));
  };

  // عند إضافة مواصفة جديدة من الديالوج
  const handleSpecAdded = async (newSpec) => {
    // تحديث القائمة العامة للمواصفات
    try {
      const response = await specificationsAPI.getAll({ status: 'active', per_page: 1000 });
      if (response && response.data) {
        setAvailableSpecifications(response.data);
      }
    } catch (error) {
      console.error('Error refreshing specifications:', error);
    }

    // إضافة المواصفة للمنتج
    const specToAdd = {
      name: {
        ar: newSpec.name?.ar || newSpec.nameAr,
        en: newSpec.name?.en || newSpec.nameEn,
      },
      value: { ar: '', en: '' },
    };

    setFormData((prev) => ({
      ...prev,
      specifications: [...prev.specifications, specToAdd],
    }));

    setSnackbar({
      open: true,
      message: 'تم إضافة المواصفة بنجاح',
      severity: 'success',
    });
  };

  // عند إضافة خيار منتج جديد، تحديث القوائم وإضافة الخيار
  const handleProductOptionAdded = (newOption) => {
    // الخيار تم حفظه بالفعل في ProductOptionManagerDialog و API
    // نعيد تحميل الخيارات للتأكد من التزامن
    loadProductOptions();
    setProductOptionsRefreshKey((prev) => prev + 1);

    // إضافة الخيار تلقائياً إلى formData إذا لم يكن موجوداً
    // newOption comes from API, so it has id, name (json), code, etc.
    const exists = formData.productOptions.find((opt) => opt.id === newOption.id);

    if (!exists) {
      // Map API option structure to what frontend expects if needed
      // Currently frontend expects: id, nameAr, nameEn, code, type, values...
      // My API returns: id, name (json), code, type, values (json)...

      const optionWithValues = {
        ...newOption,
        nameAr: newOption.name?.ar || newOption.nameAr,
        nameEn: newOption.name?.en || newOption.nameEn,
        values: [], // قائمة فارغة، سيتم إضافة القيم يدوياً
      };

      setFormData((prev) => ({
        ...prev,
        productOptions: [...prev.productOptions, optionWithValues],
      }));

      setSnackbar({
        open: true,
        message: `تم إضافة الخيار "${newOption.name?.ar || newOption.nameAr}" واختياره تلقائياً`,
        severity: 'success',
      });
    } else {
      setSnackbar({
        open: true,
        message: `تم إضافة الخيار "${newOption.name?.ar || newOption.nameAr}" بنجاح`,
        severity: 'success',
      });
    }
  };

  // عند إضافة قيمة للخيار
  const handleValueAdded = (newValue) => {
    if (!selectedOptionForValue) return;

    const { optionIndex } = selectedOptionForValue;

    // تحديث الخيار في formData بالقيمة الجديدة
    const newOptions = [...formData.productOptions];
    if (!newOptions[optionIndex].values) {
      newOptions[optionIndex].values = [];
    }
    newOptions[optionIndex].values = [...newOptions[optionIndex].values, newValue];
    setFormData((prev) => ({
      ...prev,
      productOptions: newOptions,
    }));

    // تحديث availableProductOptions لإظهار القيمة الجديدة
    const updatedAvailableOptions = [...availableProductOptions];
    const optionToUpdate = updatedAvailableOptions.find(
      (opt) => opt.id === formData.productOptions[optionIndex].id,
    );
    if (optionToUpdate) {
      optionToUpdate.values = [...(optionToUpdate.values || []), newValue];
      setAvailableProductOptions(updatedAvailableOptions);
    }

    setProductOptionsRefreshKey((prev) => prev + 1);
    setSnackbar({
      open: true,
      message: `تم إضافة القيمة "${newValue.valueAr}" بنجاح`,
      severity: 'success',
    });
  };

  // عند إضافة قسم جديد، تحديث القوائم واختيار القسم الجديد
  const handleDepartmentAdded = async (newDepartment) => {
    // تحديث القوائم من API
    try {
      const response = await departmentsAPI.getAll();
      let departments = [];
      if (Array.isArray(response)) {
        departments = response;
      } else if (response.success && response.data) {
        departments = Array.isArray(response.data) ? response.data : response.data.data || [];
      } else if (response.data && Array.isArray(response.data)) {
        departments = response.data;
      }
      setDepartmentsList(departments);
      setDepartmentsRefreshKey((prev) => prev + 1);
    } catch (error) {
      console.error('Error loading departments:', error);
      setDepartmentsList([]);
    }

    // إذا كان قسم رئيسي، اختاره تلقائياً
    if (departmentDialogMode === 'main' && newDepartment.id) {
      setFormData((prev) => ({
        ...prev,
        mainCategory: newDepartment.id.toString(),
        subCategory: '',
      }));
    }

    // إذا كان قسم فرعي، اختاره تلقائياً
    if (departmentDialogMode === 'sub' && newDepartment.id) {
      // استخدام setTimeout لضمان تحديث القوائم أولاً
      setTimeout(() => {
        setFormData((prev) => ({
          ...prev,
          subCategory: newDepartment.id.toString(),
        }));
      }, 150);
    }

    setOpenDepartmentDialog(false);
    setSnackbar({
      open: true,
      message: `تم إضافة القسم "${
        newDepartment.name || newDepartment.nameEn || newDepartment.name_en
      }" واختياره تلقائياً`,
      severity: 'success',
    });
  };

  const handleLanguageInputChange = (field, language) => (event) => {
    const value = event.target.type === 'checkbox' ? event.target.checked : event.target.value;
    setFormData((prev) => ({
      ...prev,
      [field]: {
        ...prev[field],
        [language]: value,
      },
    }));
  };

  const addLanguage = (language) => {
    if (!languageTabs.includes(language)) {
      setLanguageTabs((prev) => [...prev, language]);
      setSelectedLanguage(language);
    }
  };

  const removeLanguage = (language) => {
    if (languageTabs.length > 1 && language !== 'en') {
      setLanguageTabs((prev) => prev.filter((lang) => lang !== language));
      if (selectedLanguage === language) {
        setSelectedLanguage('en');
      }
    }
  };

  // توليد باركود تلقائي عند تحميل الصفحة للمنتج الجديد (إذا لم يكن موجوداً)
  useEffect(() => {
    if (!id && formData && !formData.barcode) {
      // توليد باركود رقمي فقط (EAN13)
      const autoBarcode = generateRandomBarcode('EAN13');
      setFormData((prev) => ({ ...prev, barcode: autoBarcode }));
    }
  }, [id]);

  // حفظ البيانات تلقائياً في localStorage عند أي تغيير
  useEffect(() => {
    // تأخير بسيط لتجنب الحفظ المفرط
    const timeoutId = setTimeout(() => {
      if (formData) {
        // حفظ البيانات كمسودة تلقائياً
        try {
          if (id) {
            // للمنتجات قيد التعديل، استخدم مفتاح مختلف
            const draftData = { ...formData };
            // إزالة البيانات الكبيرة من المسودة لتجنب تجاوز حد localStorage
            delete draftData.mainImage;
            delete draftData.images;
            delete draftData.videos;
            delete draftData.documents;
            delete draftData.description; // Description contains base64 attachments

            localStorage.setItem(`productFormDraft_${id}`, JSON.stringify(draftData));
          } else {
            // للمنتجات الجديدة، استخدم المفتاح الافتراضي
            const draftData = { ...formData };
            // إزالة البيانات الكبيرة من المسودة لتجنب تجاوز حد localStorage
            delete draftData.mainImage;
            delete draftData.images;
            delete draftData.videos;
            delete draftData.documents;
            delete draftData.description; // Description contains base64 attachments

            localStorage.setItem('productFormDraft', JSON.stringify(draftData));
          }
        } catch (error) {
          console.error('Error saving form draft:', error);
        }
      }
    }, 500); // تأخير 500ms لتقليل عدد عمليات الحفظ

    return () => clearTimeout(timeoutId);
  }, [formData, id]);

  const handleAddOtherCategory = () => {
    setFormData((prev) => ({
      ...prev,
      otherCategories: [...(prev.otherCategories || []), ''],
    }));
  };

  const handleRemoveOtherCategory = (index) => {
    setFormData((prev) => ({
      ...prev,
      otherCategories: prev.otherCategories.filter((_, i) => i !== index),
    }));
  };

  const handleOtherCategoryChange = (index, value) => {
    // Check for duplicates
    if (
      value === formData.mainCategory ||
      formData.otherCategories.some((c, i) => i !== index && c === value)
    ) {
      setSnackbar({
        open: true,
        message: 'لا يمكن تكرار نفس القسم',
        severity: 'warning',
      });
      return;
    }

    setFormData((prev) => {
      const newCats = [...prev.otherCategories];
      newCats[index] = value;
      return { ...prev, otherCategories: newCats };
    });
  };

  const handleSave = async (status = 'created') => {
    // التحقق من الحقول المطلوبة
    if (!formData.name.ar && !formData.name.en) {
      setSnackbar({
        open: true,
        message: 'يرجى إدخال اسم المنتج على الأقل بالعربية أو الإنجليزية',
        severity: 'error',
      });
      return;
    }

    setLoading(true);

    try {
      // تحضير البيانات للإرسال
      // التأكد من أن name يحتوي على strings صحيحة
      const nameData = {
        ar: formData.name?.ar || '',
        en: formData.name?.en || '',
      };

      // تحويل IDs من strings فارغة إلى null أو integers
      const convertId = (id) => {
        if (!id || id === '' || id === '0') return null;
        const numId = parseInt(id, 10);
        return isNaN(numId) ? null : numId;
      };

      const productData = {
        name: nameData,
        sku: formData.sku,
        barcode: formData.barcode || null,
        description: formData.description || null,
        short_description: formData.shortDescription || null,
        featured: formData.featured,
        store_type_id: (() => {
          if (!formData.storeType) return null;
          // البحث عن storeType من code أو id
          const storeType = storeTypesList.find(
            (st) =>
              st.code === formData.storeType ||
              st.id === parseInt(formData.storeType) ||
              String(st.id) === formData.storeType,
          );
          return storeType ? convertId(storeType.id) : null;
        })(),
        main_category_id: convertId(formData.mainCategory),
        other_category_ids: (formData.otherCategories || [])
          .map((id) => convertId(id))
          .filter((id) => id !== null),
        sub_category_id: convertId(formData.subCategory),
        brand_id: convertId(formData.brand),
        model: formData.model || null,
        cost: authAPI.canSeeCost() && formData.cost ? parseFloat(formData.cost) : null,
        wholesale_price: formData.wholesalePrice ? parseFloat(formData.wholesalePrice) : null,
        wholesale_price_includes_tax: formData.wholesalePriceIncludesTax || false,
        wholesale_tax_rate: formData.wholesaleTaxRate
          ? parseFloat(formData.wholesaleTaxRate)
          : null,
        store_cost_price: formData.storeCostPrice ? parseFloat(formData.storeCostPrice) : null,
        branch_price: formData.branchPrice ? parseFloat(formData.branchPrice) : null,
        compare_price: formData.comparePrice ? parseFloat(formData.comparePrice) : null,
        discount: formData.discount ? parseFloat(formData.discount) : null,
        discount_type: formData.discountType || 'percentage',
        discount_start_date: formData.discountStartDate || null,
        discount_end_date: formData.discountEndDate || null,
        stock: (parseInt(formData.mainStoreStock) || 0) + (parseInt(formData.suppliersStock) || 0),
        min_stock: formData.minStock ? parseInt(formData.minStock) : 0,
        max_stock: formData.maxStock ? parseInt(formData.maxStock) : null,
        main_store_stock: formData.mainStoreStock ? parseInt(formData.mainStoreStock) : 0,
        suppliers_stock: formData.suppliersStock ? parseInt(formData.suppliersStock) : 0,
        weight: formData.weight ? parseFloat(formData.weight) : null,
        dimensions: formData.dimensions || null,
        unit: formData.unit || 'piece',
        enabled: formData.enabled !== undefined ? formData.enabled : true,
        availability: formData.availability || 'available',
        product_status: formData.productStatus || 'available',
        unavailable_reason: formData.unavailableReason || null,
        digital: formData.digital || false,
        downloadable: formData.downloadable || false,
        requires_shipping:
          formData.requiresShipping !== undefined ? formData.requiresShipping : true,
        seo_title: formData.seoTitle || null,
        seo_description: formData.seoDescription || null,
        seo_keywords: formData.seoKeywords || null,
        meta_keywords: formData.metaKeywords || null,
        meta_tag_keywords: formData.metaTagKeywords || null,
        meta_tags: formData.metaTags || null,
        tags: formData.tags || null,
        keywords: formData.keywords || null,
        main_image:
          formData.mainImage && formData.mainImage.trim() !== '' ? formData.mainImage : null,
        images:
          formData.images && Array.isArray(formData.images) && formData.images.length > 0
            ? formData.images
            : null,
        videos:
          formData.videos && Array.isArray(formData.videos) && formData.videos.length > 0
            ? formData.videos
            : null,
        documents:
          formData.documents && Array.isArray(formData.documents) && formData.documents.length > 0
            ? formData.documents
            : null,
        shipping_class: formData.shippingClass || null,
        shipping_weight: formData.shippingWeight ? parseFloat(formData.shippingWeight) : null,
        shipping_dimensions: formData.shippingDimensions || null,
        free_shipping: formData.freeShipping || false,
        shipping_cost: formData.shippingCost ? parseFloat(formData.shippingCost) : null,
        tax_class: formData.taxClass || null,
        tax_rate: formData.taxRate ? parseFloat(formData.taxRate) : null,
        taxable: formData.taxable !== undefined ? formData.taxable : true,
        requires_approval: formData.requiresApproval || false,
        approval_status: formData.approvalStatus || 'pending',
        custom_fields: formData.customFields || null,
        variants: formData.variants || null,
        attributes: formData.attributes || null,
        product_options: formData.productOptions || null,
        specifications: formData.specifications || null,
        special_offers: formData.specialOffers || null,
        bundle_offers: formData.bundleOffers || null,
        cross_sell_products: formData.crossSellProducts || null,
        up_sell_products: formData.upSellProducts || null,
        reward_points: formData.rewardPoints || 0,
        loyalty_program: formData.loyaltyProgram || false,
        loyalty_multiplier: formData.loyaltyMultiplier || 1,
        warranty: formData.warranty || null,
        warranty_period: formData.warrantyPeriod || null,
        warranty_type: formData.warrantyType || null,
        customer_categories: formData.customerCategories || null,
        image_properties: formData.imageProperties || null,
        status: status === 'saved as draft' ? 'draft' : 'active',
      };

      // إرسال البيانات إلى API
      let response;
      if (id) {
        // تحديث منتج موجود
        response = await productsAPI.update(id, productData);
      } else {
        // إنشاء منتج جديد
        response = await productsAPI.create(productData);
      }

      if (response.success) {
        // إرسال حدث لتحديث قائمة المنتجات
        window.dispatchEvent(new Event('productsUpdated'));

        setLoading(false);
        setSnackbar({
          open: true,
          message: id ? 'تم تحديث المنتج بنجاح' : 'تم إنشاء المنتج بنجاح',
          severity: 'success',
        });

        // إذا كان منتج جديد، مسح البيانات لإضافة منتج جديد
        if (!id) {
          // إعادة تعيين formData إلى القيم الافتراضية
          setFormData({
            name: { en: '', ar: '' },
            sku: '',
            barcode: '',
            description: { en: '', ar: '' },
            shortDescription: { en: '', ar: '' },
            storeType: '',
            mainCategory: '',
            subCategory: '',
            brand: '',
            model: '',
            cost: '',
            wholesalePrice: '',
            wholesalePriceIncludesTax: false,
            wholesaleTaxRate: '',
            storeCostPrice: '',
            branchPrice: '',
            comparePrice: '',
            discount: '',
            discountType: 'percentage',
            discountStartDate: '',
            discountEndDate: '',
            stock: '',
            minStock: '',
            maxStock: '',
            mainStoreStock: '',
            suppliersStock: '',
            weight: '',
            dimensions: { length: '', width: '', height: '' },
            unit: 'piece',
            enabled: true,
            availability: 'available',
            productStatus: 'available',
            unavailableReason: '1-7_days',
            digital: false,
            downloadable: false,
            requiresShipping: true,
            seoTitle: { en: '', ar: '' },
            seoDescription: { en: '', ar: '' },
            seoKeywords: '',
            metaKeywords: '',
            metaTagKeywords: '',
            metaTags: [],
            tags: [],
            keywords: [],
            availableStores: [],
            storeSpecificPricing: {},
            storeSpecificStock: {},
            specifications: [],
            productOptions: [],
            customerCategories: {
              retail: { enabled: false, price: '' },
              wholesale: { enabled: false, price: '' },
            },
            warranty: '',
            warrantyPeriod: '',
            warrantyType: '',
            imageProperties: {
              required: false,
              minImages: 1,
              maxImages: 10,
              allowedFormats: ['jpg', 'jpeg', 'png', 'webp'],
              maxFileSize: 5,
              seoEnabled: false,
            },
            specialOffers: [],
            bundleOffers: [],
            crossSellProducts: [],
            upSellProducts: [],
            rewardPoints: 0,
            loyaltyProgram: false,
            loyaltyMultiplier: 1,
            mainImage: '',
            images: [],
            videos: [],
            documents: [],
            shippingClass: '',
            shippingWeight: '',
            shippingDimensions: { length: '', width: '', height: '' },
            freeShipping: false,
            shippingCost: '',
            taxClass: '',
            taxRate: '',
            taxable: true,
            requiresApproval: false,
            approvalStatus: 'pending',
            customFields: [],
            variants: [],
            attributes: [],
          });

          // حذف المسودة المحفوظة
          localStorage.removeItem('productFormDraft');
        }

        // الانتقال إلى صفحة قائمة المنتجات بعد ثانية واحدة
        setTimeout(() => {
          navigate('/system/catalog/products/list');
        }, 1500);
      } else {
        throw new Error(response.message || 'حدث خطأ أثناء حفظ المنتج');
      }
    } catch (error) {
      setLoading(false);
      console.error('Error saving product:', error); // للتشخيص
      setSnackbar({
        open: true,
        message: error.message || 'حدث خطأ أثناء حفظ المنتج',
        severity: 'error',
      });
      console.error('Error saving product:', error);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  // دالة لإعادة تعيين formData إلى القيم الافتراضية
  const resetFormData = () => {
    setFormData({
      name: { en: '', ar: '' },
      sku: '',
      barcode: '',
      description: { en: '', ar: '' },
      shortDescription: { en: '', ar: '' },
      storeType: '',
      mainCategory: '',
      otherCategories: [],
      subCategory: '',
      brand: '',
      model: '',
      cost: '',
      wholesalePrice: '',
      wholesalePriceIncludesTax: false,
      wholesaleTaxRate: '',
      storeCostPrice: '',
      branchPrice: '',
      comparePrice: '',
      discount: '',
      discountType: 'percentage',
      discountStartDate: '',
      discountEndDate: '',
      stock: '',
      minStock: '',
      maxStock: '',
      mainStoreStock: '',
      suppliersStock: '',
      weight: '',
      dimensions: { length: '', width: '', height: '' },
      unit: 'piece',
      enabled: true,
      availability: 'available',
      productStatus: 'available',
      unavailableReason: '1-7_days',
      digital: false,
      downloadable: false,
      requiresShipping: true,
      seoTitle: { en: '', ar: '' },
      seoDescription: { en: '', ar: '' },
      seoKeywords: '',
      metaKeywords: '',
      metaTagKeywords: '',
      metaTags: [],
      tags: [],
      keywords: [],
      availableStores: [],
      storeSpecificPricing: {},
      storeSpecificStock: {},
      specifications: [],
      productOptions: [],
      customerCategories: {
        retail: { enabled: false, price: '' },
        wholesale: { enabled: false, price: '' },
      },
      warranty: '',
      warrantyPeriod: '',
      warrantyType: '',
      imageProperties: {
        required: false,
        minImages: 1,
        maxImages: 10,
        allowedFormats: ['jpg', 'jpeg', 'png', 'webp'],
        maxFileSize: 20,
        seoEnabled: false,
      },
      specialOffers: [],
      bundleOffers: [],
      crossSellProducts: [],
      upSellProducts: [],
      rewardPoints: 0,
      loyaltyProgram: false,
      loyaltyMultiplier: 1,
      mainImage: '',
      images: [],
      videos: [],
      documents: [],
      shippingClass: '',
      shippingWeight: '',
      shippingDimensions: { length: '', width: '', height: '' },
      freeShipping: false,
      shippingCost: '',
      taxClass: '',
      taxRate: '',
      taxable: true,
      requiresApproval: false,
      approvalStatus: 'pending',
      customFields: [],
      variants: [],
      attributes: [],
    });
  };

  // طباعة الباركود
  const handlePrintBarcode = (barcodeValue) => {
    if (!barcodeValue) return;

    const printWindow = window.open('', '_blank', 'width=600,height=400');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>طباعة الباركود</title>
            <style>
              body {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                height: 100vh;
                margin: 0;
                font-family: Arial, sans-serif;
              }
              .barcode-container {
                text-align: center;
              }
              @media print {
                .no-print { display: none; }
              }
            </style>
            <script src="https://cdn.jsdelivr.net/npm/jsbarcode@3.11.0/dist/JsBarcode.all.min.js"></script>
          </head>
          <body>
            <div class="barcode-container">
              <svg id="barcode"></svg>
            </div>
            <script>
              try {
                JsBarcode("#barcode", "${barcodeValue}", {
                  format: "CODE128",
                  width: 2,
                  height: 100,
                  displayValue: true
                });
                window.onload = function() {
                  window.print();
                  window.onafterprint = function() {
                    window.close();
                  };
                };
              } catch (e) {
                document.body.innerHTML = '<div style="color:red">خطأ في توليد الباركود: ' + e.message + '</div>';
              }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  // التحقق من وجود بيانات في النموذج
  const hasFormData = () => {
    // التحقق من الحقول الأساسية
    if (
      formData.name.ar ||
      formData.name.en ||
      formData.sku ||
      formData.description.ar ||
      formData.description.en ||
      formData.shortDescription.ar ||
      formData.shortDescription.en ||
      formData.storeType ||
      formData.mainCategory ||
      formData.subCategory ||
      formData.brand ||
      formData.model ||
      formData.cost ||
      formData.wholesalePrice ||
      formData.storeCostPrice ||
      formData.branchPrice ||
      formData.comparePrice ||
      formData.stock ||
      formData.minStock ||
      formData.maxStock ||
      formData.mainStoreStock ||
      formData.suppliersStock ||
      formData.weight ||
      formData.dimensions.length ||
      formData.dimensions.width ||
      formData.dimensions.height ||
      formData.mainImage ||
      formData.images.length > 0 ||
      formData.videos.length > 0 ||
      formData.specifications.length > 0 ||
      formData.productOptions.length > 0 ||
      formData.specialOffers.length > 0 ||
      formData.bundleOffers.length > 0 ||
      formData.seoKeywords ||
      formData.metaKeywords ||
      formData.metaTagKeywords ||
      formData.seoTitle.ar ||
      formData.seoTitle.en ||
      formData.seoDescription.ar ||
      formData.seoDescription.en
    ) {
      return true;
    }
    return false;
  };

  // معالجة الإلغاء
  const handleCancel = () => {
    // مسح المسودات من localStorage
    if (id) {
      localStorage.removeItem(`productFormDraft_${id}`);
    } else {
      localStorage.removeItem('productFormDraft');
    }

    // الانتقال مباشرة إلى قائمة المنتجات
    navigate('/system/catalog/products/list', { replace: true });
  };

  return (
    <Box sx={{ p: 3 }}>
      {/* Enhanced Header with Stats */}
      <Box sx={{ mb: 4 }}>
        <Box
          sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 3 }}
        >
          <Box>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: 'primary.main' }}>
              {id ? 'تعديل المنتج' : 'إضافة منتج جديد'}
            </Typography>
            <Typography variant="body1" sx={{ mb: 2, color: 'text.secondary' }}>
              {id
                ? 'قم بتعديل معلومات المنتج وتحديث التفاصيل'
                : 'أضف منتج جديد إلى كتالوجك مع جميع التفاصيل والمعلومات'}
            </Typography>
            <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} sx={{ mt: 1 }}>
              <Link
                color="inherit"
                href="/main-store"
                sx={{ display: 'flex', alignItems: 'center' }}
              >
                <HomeIcon sx={{ mr: 0.5 }} fontSize="inherit" />
                لوحة التحكم
              </Link>
              <Link color="inherit" href="/main-store/catalog">
                الكتالوج
              </Link>
              <Link color="inherit" href="/main-store/catalog/products/list">
                المنتجات
              </Link>
              <Typography color="text.primary">إنشاء منتج</Typography>
            </Breadcrumbs>
          </Box>

          <Stack direction="row" spacing={2} alignItems="center">
            {/* Language Selector */}
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>اللغة</InputLabel>
              <Select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                label="اللغة"
              >
                <MenuItem value="ar">العربية</MenuItem>
                <MenuItem value="en">الإنجليزية</MenuItem>
              </Select>
            </FormControl>

            <Button variant="outlined" startIcon={<CancelIcon />} onClick={handleCancel}>
              إلغاء
            </Button>
            <Button
              variant="contained"
              startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
              onClick={handleSave}
              disabled={loading}
            >
              {loading
                ? id
                  ? 'جاري التعديل...'
                  : 'جاري الحفظ...'
                : id
                ? 'تعديل المنتج'
                : 'حفظ المنتج'}
            </Button>
          </Stack>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Main Content */}
        <Grid size={{ xs: 12 }}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
              <Tabs
                value={activeTab}
                onChange={handleTabChange}
                variant="scrollable"
                scrollButtons="auto"
              >
                <Tab label="عام" icon={<SettingsIcon />} />
                <Tab label="التسعير" icon={<MoneyIcon />} />
                <Tab label="خيارات المنتج" icon={<DescriptionIcon />} />
                <Tab label="المواصفات" icon={<StarIcon />} />
                <Tab label="المخزون" icon={<InventoryIcon />} />
                <Tab label="العروض والترويج" icon={<DiscountIcon />} />
                <Tab label="الوسائط والملفات" icon={<ImageIcon />} />
              </Tabs>
            </Box>

            {/* General Tab */}
            {activeTab === 0 && (
              <Grid container spacing={3}>
                {/* Product Main Image */}
                <Grid size={{ xs: 12 }}>
                  <Typography variant="h6" gutterBottom>
                    <ImageIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    الصورة الأساسية للمنتج
                  </Typography>
                  {formData.mainImage ? (
                    <Box
                      sx={{
                        position: 'relative',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        maxWidth: 500,
                        width: '100%',
                        mb: 2,
                        mx: 'auto',
                      }}
                    >
                      <Box
                        component="img"
                        src={formData.mainImage}
                        alt="الصورة الأساسية"
                        sx={{
                          width: '100%',
                          height: 'auto',
                          maxHeight: 400,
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
                          setFormData((prev) => ({ ...prev, mainImage: '' }));
                        }}
                      >
                        <DeleteIcon />
                      </IconButton>
                      <Button
                        variant="outlined"
                        startIcon={<UploadIcon />}
                        onClick={() => {
                          document.getElementById('main-image-upload').click();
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
                        document.getElementById('main-image-upload').click();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        const files = Array.from(e.dataTransfer.files);
                        if (files.length > 0 && files[0].type.startsWith('image/')) {
                          handleMainImageUpload(files[0]);
                        }
                      }}
                      onDragOver={(e) => {
                        e.preventDefault();
                      }}
                    >
                      <CloudUploadIcon sx={{ fontSize: 48, mb: 2, color: 'primary.main' }} />
                      <Typography variant="h6" gutterBottom>
                        رفع الصورة الأساسية للمنتج
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        اسحب وأفلت الصورة هنا أو انقر للتصفح
                      </Typography>
                      <Button variant="contained" startIcon={<UploadIcon />} sx={{ mr: 2 }}>
                        رفع الصورة
                      </Button>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        display="block"
                        sx={{ mt: 1 }}
                      >
                        الصيغ المدعومة: JPG, PNG, WEBP (حد أقصى 5MB)
                      </Typography>
                    </Box>
                  )}
                  <input
                    id="main-image-upload"
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleMainImageUpload(file);
                      }
                    }}
                  />
                </Grid>

                {/* Language Tabs */}
                <Grid size={{ xs: 12 }}>
                  <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
                    <Tabs
                      value={selectedLanguage === 'ar' ? 0 : 1}
                      onChange={(event, newValue) => {
                        setSelectedLanguage(newValue === 0 ? 'ar' : 'en');
                      }}
                      variant="fullWidth"
                    >
                      <Tab label="العربية" />
                      <Tab label="English" />
                    </Tabs>
                  </Box>
                </Grid>

                {/* Product Name */}
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label={`اسم المنتج (${selectedLanguage === 'en' ? 'English' : 'العربية'})`}
                    value={formData.name[selectedLanguage] || ''}
                    onChange={handleLanguageInputChange('name', selectedLanguage)}
                    placeholder={
                      selectedLanguage === 'en' ? 'Enter product name' : 'أدخل اسم المنتج'
                    }
                    required
                    helperText={
                      selectedLanguage === 'en'
                        ? 'The main product name that will be displayed to customers'
                        : 'الاسم الرئيسي للمنتج الذي سيظهر للعملاء'
                    }
                    dir={selectedLanguage === 'ar' ? 'rtl' : 'ltr'}
                  />
                </Grid>

                {/* SKU */}
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="باركود المنتج الرئيسي"
                    value={formData.sku}
                    onChange={handleInputChange('sku')}
                    placeholder="Enter SKU"
                    helperText="رمز التخزين - معرف فريد"
                  />
                </Grid>

                {/* Store Type */}
                <Grid size={{ xs: 12 }}>
                  <Stack direction="row" spacing={1} alignItems="flex-start">
                    <FormControl fullWidth>
                      <InputLabel>نوع المتجر</InputLabel>
                      <Select
                        value={(() => {
                          // إذا كانت القائمة فارغة، إرجاع قيمة فارغة دائماً
                          if (storeTypesList.length === 0) {
                            return '';
                          }

                          // إذا لم يكن هناك storeType محدد، إرجاع قيمة فارغة
                          if (!formData.storeType) {
                            return '';
                          }

                          // البحث عن storeType من code أو id
                          const storeType = storeTypesList.find(
                            (st) =>
                              st.code === formData.storeType ||
                              st.id === parseInt(formData.storeType) ||
                              String(st.id) === formData.storeType,
                          );

                          // إذا وجد storeType، إرجاع code
                          if (storeType) {
                            return storeType.code || String(storeType.id) || '';
                          }

                          // إذا لم يكن موجوداً، إرجاع قيمة فارغة (سيتم تنظيفها في useEffect)
                          return '';
                        })()}
                        label="نوع المتجر"
                        onChange={(e) => {
                          // عند تغيير نوع المتجر، يجب تفريغ الأقسام
                          setFormData((prev) => ({
                            ...prev,
                            storeType: e.target.value,
                            mainCategory: '',
                            subCategory: '',
                          }));
                        }}
                        key={`store-type-${storeTypesRefreshKey}`}
                      >
                        <MenuItem value="">اختر نوع المتجر</MenuItem>
                        {storeTypesList.map((storeType) => (
                          <MenuItem key={storeType.id} value={storeType.code}>
                            {selectedLanguage === 'en'
                              ? storeType.name_en || storeType.nameEn || storeType.name
                              : storeType.name}
                          </MenuItem>
                        ))}
                      </Select>
                      <Typography variant="caption" color="text.secondary" sx={{ mt: 1 }}>
                        حدد نوع المتجر الذي سيظهر فيه هذا المنتج
                      </Typography>
                    </FormControl>
                    <Button
                      variant="outlined"
                      startIcon={<AddIcon />}
                      onClick={(e) => {
                        e.currentTarget.blur(); // إزالة focus من الزر قبل فتح Dialog
                        setOpenStoreTypeDialog(true);
                      }}
                      sx={{ minWidth: 150, whiteSpace: 'nowrap' }}
                    >
                      إضافة نوع متجر
                    </Button>
                  </Stack>
                </Grid>

                {/* Main Category */}
                <Grid size={{ xs: 12 }}>
                  <Stack direction="row" spacing={1} alignItems="flex-start">
                    <FormControl fullWidth>
                      <InputLabel>القسم الرئيسي</InputLabel>
                      <Select
                        value={(() => {
                          // إذا كانت القائمة فارغة، إرجاع '' دائماً
                          if (departmentsList.length === 0) {
                            return '';
                          }

                          if (!formData.mainCategory) {
                            return '';
                          }

                          // إذا لم يكن هناك storeType، إرجاع ''
                          if (!formData.storeType) {
                            return '';
                          }

                          // البحث عن storeType ID من code
                          const storeTypeObj = storeTypesList.find(
                            (st) =>
                              st.code === formData.storeType ||
                              st.id === parseInt(formData.storeType),
                          );
                          const storeTypeId = storeTypeObj?.id;

                          // تصفية الأقسام الرئيسية حسب store_type_id
                          // اعرض فقط الأقسام التي تطابق store_type_id المختار
                          const mainDepts = departmentsList.filter((dept) => {
                            const isMain = dept.type === 'main' || !dept.parent_id;
                            const isEnabled = dept.enabled !== false;

                            if (!isMain || !isEnabled) return false;

                            // اعرض فقط الأقسام التي تطابق store_type_id المختار
                            if (storeTypeId !== null && storeTypeId !== undefined) {
                              return dept.store_type_id === storeTypeId;
                            }

                            return false;
                          });

                          // التحقق من أن القيمة موجودة في القائمة المتاحة
                          const mainDeptId = parseInt(formData.mainCategory);
                          const exists = mainDepts.some(
                            (dept) =>
                              dept.id === mainDeptId || dept.id === parseInt(formData.mainCategory),
                          );

                          // إذا لم تكن القيمة موجودة، إرجاع '' (سيتم تنظيفها في useEffect)
                          return exists ? String(formData.mainCategory) : '';
                        })()}
                        label="القسم الرئيسي"
                        onChange={handleInputChange('mainCategory')}
                        key={`main-category-${departmentsRefreshKey}-${formData.storeType}`}
                      >
                        <MenuItem value="">
                          {formData.storeType ? 'اختر القسم الرئيسي' : 'اختر نوع المتجر أولاً'}
                        </MenuItem>
                        {(() => {
                          // إذا لم يكن هناك storeType، لا تعرض أي أقسام (يجب اختيار نوع المتجر أولاً)
                          if (!formData.storeType) {
                            return null;
                          }

                          // البحث عن storeType ID من code
                          const storeTypeObj = storeTypesList.find(
                            (st) =>
                              st.code === formData.storeType ||
                              st.id === parseInt(formData.storeType),
                          );
                          const storeTypeId = storeTypeObj?.id;

                          // تصفية الأقسام الرئيسية حسب store_type_id
                          // اعرض فقط الأقسام التي تطابق store_type_id المختار
                          const mainDepts = departmentsList.filter((dept) => {
                            const isMain = dept.type === 'main' || !dept.parent_id;
                            const isEnabled = dept.enabled !== false;

                            if (!isMain || !isEnabled) return false;

                            // اعرض فقط الأقسام التي تطابق store_type_id المختار
                            if (storeTypeId !== null && storeTypeId !== undefined) {
                              return dept.store_type_id === storeTypeId;
                            }

                            return false;
                          });

                          return mainDepts.map((dept) => (
                            <MenuItem key={dept.id} value={String(dept.id)}>
                              {selectedLanguage === 'en'
                                ? dept.name_en || dept.nameEn || dept.name
                                : dept.name || dept.name_en}
                            </MenuItem>
                          ));
                        })()}
                      </Select>
                    </FormControl>
                    <Button
                      variant="outlined"
                      startIcon={<AddIcon />}
                      onClick={(e) => {
                        e.currentTarget.blur(); // إزالة focus من الزر قبل فتح Dialog
                        if (!formData.storeType) {
                          setSnackbar({
                            open: true,
                            message: 'يرجى اختيار نوع المتجر أولاً',
                            severity: 'warning',
                          });
                          return;
                        }
                        setDepartmentDialogMode('main');
                        setOpenDepartmentDialog(true);
                      }}
                      disabled={!formData.storeType}
                      sx={{ minWidth: 150, whiteSpace: 'nowrap' }}
                    >
                      إضافة قسم رئيسي
                    </Button>
                  </Stack>

                  {/* Additional Main Categories */}
                  {(formData.otherCategories || []).map((catId, index) => {
                    // Prepare filtered departments
                    let availableDepts = [];
                    let safeValue = '';

                    if (formData.storeType) {
                      const storeTypeObj = storeTypesList.find(
                        (st) =>
                          String(st.code) === String(formData.storeType) ||
                          String(st.id) === String(formData.storeType),
                      );
                      const storeTypeId = storeTypeObj?.id;

                      availableDepts = departmentsList.filter((dept) => {
                        const isMain = dept.type === 'main' || !dept.parent_id;
                        const isEnabled = dept.enabled !== false;
                        const matchesStore = storeTypeId
                          ? dept.store_type_id === storeTypeId
                          : true;
                        return isMain && isEnabled && matchesStore;
                      });

                      // Check if current value is valid
                      if (availableDepts.some((d) => String(d.id) === String(catId))) {
                        safeValue = String(catId);
                      }
                    }

                    return (
                      <Stack
                        direction="row"
                        spacing={1}
                        alignItems="flex-start"
                        sx={{ mt: 2 }}
                        key={index}
                      >
                        <FormControl fullWidth>
                          <InputLabel>قسم رئيسي إضافي {index + 1}</InputLabel>
                          <Select
                            value={safeValue}
                            label={`قسم رئيسي إضافي ${index + 1}`}
                            onChange={(e) => handleOtherCategoryChange(index, e.target.value)}
                          >
                            <MenuItem value="">اختر القسم</MenuItem>
                            {availableDepts.map((dept) => (
                              <MenuItem
                                key={dept.id}
                                value={String(dept.id)}
                                // disable logic
                                disabled={
                                  dept.id === parseInt(formData.mainCategory) ||
                                  (formData.otherCategories.includes(String(dept.id)) &&
                                    formData.otherCategories.indexOf(String(dept.id)) !== index)
                                }
                              >
                                {selectedLanguage === 'en'
                                  ? dept.name_en || dept.nameEn || dept.name
                                  : dept.name || dept.name_en}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                        <IconButton
                          onClick={() => handleRemoveOtherCategory(index)}
                          color="error"
                          sx={{ mt: 1 }}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Stack>
                    );
                  })}

                  <Button
                    variant="text"
                    startIcon={<AddIcon />}
                    onClick={handleAddOtherCategory}
                    sx={{ mt: 1 }}
                    disabled={!formData.mainCategory}
                  >
                    إضافة قسم رئيسي آخر
                  </Button>
                </Grid>

                {/* Sub Category */}
                <Grid size={{ xs: 12 }}>
                  <Stack direction="row" spacing={1} alignItems="flex-start">
                    <FormControl fullWidth>
                      <InputLabel>القسم الفرعي</InputLabel>
                      <Select
                        value={(() => {
                          // إذا كانت القائمة فارغة، إرجاع '' دائماً
                          if (departmentsList.length === 0) {
                            return '';
                          }

                          if (!formData.mainCategory || !formData.subCategory) {
                            return '';
                          }

                          const mainDeptId = parseInt(formData.mainCategory);
                          const subDeptId = parseInt(formData.subCategory);

                          // البحث عن الأقسام الفرعية من API
                          const subDepts = departmentsList.filter(
                            (dept) =>
                              dept.type === 'sub' &&
                              dept.parent_id === mainDeptId &&
                              dept.enabled !== false,
                          );

                          // التحقق من أن القيمة موجودة في القائمة المتاحة
                          const exists = subDepts.some(
                            (dept) =>
                              dept.id === subDeptId || dept.id === parseInt(formData.subCategory),
                          );

                          // إذا لم تكن القيمة موجودة، تنظيف formData
                          if (!exists && formData.subCategory) {
                            setTimeout(() => {
                              setFormData((prev) => ({ ...prev, subCategory: '' }));
                            }, 0);
                            return '';
                          }

                          return exists ? String(formData.subCategory) : '';
                        })()}
                        label="القسم الفرعي"
                        onChange={handleInputChange('subCategory')}
                        disabled={!formData.mainCategory}
                        key={`sub-category-${departmentsRefreshKey}-${formData.mainCategory}`}
                      >
                        {!formData.mainCategory ? (
                          <MenuItem value="">بدون</MenuItem>
                        ) : (
                          (() => {
                            const mainDeptId = parseInt(formData.mainCategory);
                            // البحث عن الأقسام الفرعية من API
                            const subDepts = departmentsList.filter(
                              (dept) =>
                                dept.type === 'sub' &&
                                dept.parent_id === mainDeptId &&
                                dept.enabled !== false,
                            );

                            if (subDepts.length > 0) {
                              return [
                                <MenuItem key="select-sub" value="">
                                  اختر القسم الفرعي
                                </MenuItem>,
                                ...subDepts.map((subDept) => (
                                  <MenuItem key={subDept.id} value={String(subDept.id)}>
                                    {selectedLanguage === 'en'
                                      ? subDept.name_en || subDept.nameEn || subDept.name
                                      : subDept.name || subDept.name_en}
                                  </MenuItem>
                                )),
                              ];
                            } else {
                              return <MenuItem value="">بدون</MenuItem>;
                            }
                          })()
                        )}
                      </Select>
                    </FormControl>
                    <Button
                      variant="outlined"
                      startIcon={<AddIcon />}
                      onClick={(e) => {
                        e.currentTarget.blur(); // إزالة focus من الزر قبل فتح Dialog
                        if (!formData.mainCategory) {
                          setSnackbar({
                            open: true,
                            message: 'يرجى اختيار قسم رئيسي أولاً',
                            severity: 'warning',
                          });
                          return;
                        }
                        setDepartmentDialogMode('sub');
                        setOpenDepartmentDialog(true);
                      }}
                      disabled={!formData.mainCategory}
                      sx={{ minWidth: 150, whiteSpace: 'nowrap' }}
                    >
                      إضافة قسم فرعي
                    </Button>
                  </Stack>
                </Grid>

                {/* Brand */}
                <Grid size={{ xs: 12 }}>
                  <Stack direction="row" spacing={1} alignItems="flex-start">
                    <FormControl fullWidth>
                      <InputLabel>العلامة التجارية</InputLabel>
                      <Select
                        value={(() => {
                          // إذا كانت القائمة فارغة، إرجاع '' دائماً
                          if (brandsList.length === 0) {
                            return '';
                          }

                          if (!formData.brand) {
                            return '';
                          }

                          const exists = brandsList.some(
                            (brand) =>
                              brand.id === parseInt(formData.brand) || brand.id === formData.brand,
                          );

                          // إذا لم تكن القيمة موجودة، إرجاع '' (سيتم تنظيفها في useEffect)
                          return exists ? String(formData.brand) : '';
                        })()}
                        label="العلامة التجارية"
                        onChange={handleInputChange('brand')}
                        key={`brand-${brandsRefreshKey}`}
                      >
                        <MenuItem value="">اختر العلامة التجارية</MenuItem>
                        {brandsList.map((brand) => (
                          <MenuItem key={brand.id} value={String(brand.id)}>
                            {selectedLanguage === 'en'
                              ? brand.name_en || brand.nameEn || brand.name
                              : brand.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    <Button
                      variant="outlined"
                      startIcon={<AddIcon />}
                      onClick={(e) => {
                        e.currentTarget.blur(); // إزالة focus من الزر قبل فتح Dialog
                        setOpenBrandDialog(true);
                      }}
                      sx={{ minWidth: 150, whiteSpace: 'nowrap' }}
                    >
                      إضافة علامة تجارية
                    </Button>
                  </Stack>
                </Grid>

                {/* Model */}
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="الموديل"
                    value={formData.model}
                    onChange={handleInputChange('model')}
                    placeholder="أدخل رقم الموديل"
                  />
                </Grid>

                {/* Barcode */}
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="الباركود"
                    value={formData.barcode}
                    onChange={handleInputChange('barcode')}
                    placeholder="سيتم توليد الباركود تلقائياً"
                    helperText="باركود المنتج للمسح الضوئي"
                    InputProps={{
                      endAdornment: (
                        <Stack direction="row" spacing={1}>
                          <Button
                            size="small"
                            variant="outlined"
                            startIcon={<RefreshIcon />}
                            onClick={() => {
                              // توليد باركود رقمي جديد
                              const newBarcode = generateRandomBarcode('EAN13');
                              setFormData({ ...formData, barcode: newBarcode });
                            }}
                          >
                            توليد
                          </Button>
                          <IconButton
                            size="small"
                            onClick={() => handlePrintBarcode(formData.barcode)}
                            disabled={!formData.barcode}
                            title="طباعة الباركود"
                          >
                            <PrintIcon />
                          </IconButton>
                        </Stack>
                      ),
                    }}
                    onKeyDown={(e) => {
                      // منع إرسال النموذج عند الضغط على Enter (لأجهزة المسح الضوئي)
                      if (e.key === 'Enter') {
                        e.preventDefault();
                      }
                    }}
                  />
                </Grid>

                {/* Full Description */}
                <Grid size={{ xs: 12 }}>
                  <TiptapEditor
                    value={formData.description[selectedLanguage] || ''}
                    onChange={(value) => {
                      const event = { target: { value } };
                      handleLanguageInputChange('description', selectedLanguage)(event);
                    }}
                    language={selectedLanguage}
                    placeholder={
                      selectedLanguage === 'en' ? 'Detailed product description' : 'وصف مفصل للمنتج'
                    }
                    label={`وصف كامل للمنتج (${selectedLanguage === 'en' ? 'English' : 'العربية'})`}
                    helperText={
                      selectedLanguage === 'en'
                        ? 'Complete product description with all details and features'
                        : 'وصف كامل للمنتج مع جميع التفاصيل والمميزات'
                    }
                  />
                </Grid>

                {/* SEO Section */}
                <Grid size={{ xs: 12 }}>
                  <Typography variant="h6" gutterBottom sx={{ mt: 3 }}>
                    <SearchIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    إعدادات SEO
                  </Typography>
                </Grid>

                {/* SEO Keywords */}
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label={`كلمات SEO (${selectedLanguage === 'en' ? 'English' : 'العربية'})`}
                    value={formData.seoKeywords || ''}
                    onChange={handleInputChange('seoKeywords')}
                    placeholder={
                      selectedLanguage === 'en'
                        ? 'SEO keywords separated by commas'
                        : 'كلمات SEO مفصولة بفواصل'
                    }
                    helperText="الكلمات المفتاحية لتحسين محركات البحث"
                    dir={selectedLanguage === 'ar' ? 'rtl' : 'ltr'}
                  />
                </Grid>

                {/* Meta Tag Title */}
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label={`عنوان الميتا تاج (${
                      selectedLanguage === 'en' ? 'English' : 'العربية'
                    })`}
                    value={formData.seoTitle[selectedLanguage] || ''}
                    onChange={handleLanguageInputChange('seoTitle', selectedLanguage)}
                    placeholder={
                      selectedLanguage === 'en'
                        ? 'SEO optimized title (50-60 characters)'
                        : 'عنوان محسن لمحركات البحث (50-60 حرف)'
                    }
                    helperText={`${(formData.seoTitle[selectedLanguage] || '').length}/60 كلمة`}
                    inputProps={{ maxLength: 60 }}
                    dir={selectedLanguage === 'ar' ? 'rtl' : 'ltr'}
                  />
                </Grid>

                {/* Meta Tag Description */}
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    multiline
                    rows={2}
                    label={`وصف ميتا تاج المنتج (${
                      selectedLanguage === 'en' ? 'English' : 'العربية'
                    })`}
                    value={formData.seoDescription[selectedLanguage] || ''}
                    onChange={handleLanguageInputChange('seoDescription', selectedLanguage)}
                    placeholder={
                      selectedLanguage === 'en'
                        ? 'Meta description for search engines (150-160 characters)'
                        : 'وصف ميتا لمحركات البحث (150-160 حرف)'
                    }
                    helperText={`${
                      (formData.seoDescription[selectedLanguage] || '').length
                    }/160 characters`}
                    inputProps={{ maxLength: 160 }}
                    dir={selectedLanguage === 'ar' ? 'rtl' : 'ltr'}
                  />
                </Grid>

                {/* Meta Tag Keywords */}
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label={`كلمات الميتا تاج (${
                      selectedLanguage === 'en' ? 'English' : 'العربية'
                    })`}
                    value={formData.metaTagKeywords || ''}
                    onChange={handleInputChange('metaTagKeywords')}
                    placeholder={
                      selectedLanguage === 'en'
                        ? 'Meta tag keywords separated by commas'
                        : 'كلمات الميتا تاج مفصولة بفواصل'
                    }
                    helperText="كلمات الميتا تاج لتحسين محركات البحث"
                    dir={selectedLanguage === 'ar' ? 'rtl' : 'ltr'}
                  />
                </Grid>

                {/* Keywords */}
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="الكلمات الدليلية"
                    value={formData.metaKeywords}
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
                      setFormData((prev) => ({
                        ...prev,
                        metaKeywords: value,
                      }));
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
                        setFormData((prev) => ({
                          ...prev,
                          metaKeywords: value,
                        }));
                      }
                    }}
                    placeholder="أدخل الكلمات الدليلية مفصولة بفواصل (مثال: كلمة1، كلمة2، كلمة3)"
                    helperText="الكلمات الدليلية لتحسين محركات البحث - استخدم الفاصلة للفصل بين الكلمات"
                  />
                </Grid>

                {/* Product Status (Enabled/Disabled) */}
                <Grid size={{ xs: 12 }}>
                  <FormControl fullWidth>
                    <InputLabel>حالة المنتج</InputLabel>
                    <Select
                      value={formData.enabled ? 'enabled' : 'disabled'}
                      label="حالة المنتج"
                      onChange={(e) => {
                        setFormData((prev) => ({
                          ...prev,
                          enabled: e.target.value === 'enabled',
                        }));
                      }}
                    >
                      <MenuItem value="enabled">تمكين</MenuItem>
                      <MenuItem value="disabled">تعطيل</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                {/* Featured Product */}
                <Grid size={{ xs: 12 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.featured}
                        onChange={(e) =>
                          setFormData((prev) => ({ ...prev, featured: e.target.checked }))
                        }
                        color="primary"
                      />
                    }
                    label="منتج مميز (يظهر في الصفحة الرئيسية)"
                  />
                </Grid>

                {/* Product Availability */}
                <Grid size={{ xs: 12 }}>
                  <FormControl fullWidth>
                    <InputLabel>توفر المنتج</InputLabel>
                    <Select
                      value={formData.availability}
                      label="توفر المنتج"
                      onChange={handleInputChange('availability')}
                    >
                      <MenuItem value="available">متوفر</MenuItem>
                      <MenuItem value="unavailable">غير متوفر</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                {/* Product Status - Available */}
                {formData.availability === 'available' && (
                  <Grid size={{ xs: 12 }}>
                    <FormControl fullWidth>
                      <InputLabel>حالة المنتج المتوفر</InputLabel>
                      <Select
                        value={formData.productStatus}
                        label="حالة المنتج المتوفر"
                        onChange={handleInputChange('productStatus')}
                      >
                        <MenuItem value="new">جديد</MenuItem>
                        <MenuItem value="just_arrived">وصل حديثاً</MenuItem>
                        <MenuItem value="available">متوفر</MenuItem>
                        <MenuItem value="best_selling">الأكثر مبيعاً</MenuItem>
                        <MenuItem value="most_requested">الأكثر طلباً</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                )}

                {/* Unavailable Status - Unavailable */}
                {formData.availability === 'unavailable' && (
                  <Grid size={{ xs: 12 }}>
                    <FormControl fullWidth>
                      <InputLabel>حالة عدم التوفر</InputLabel>
                      <Select
                        value={formData.unavailableReason}
                        label="حالة عدم التوفر"
                        onChange={handleInputChange('unavailableReason')}
                      >
                        <MenuItem value="unavailable">غير متوفر</MenuItem>
                        <MenuItem value="1-3_days">من 1 - 3 أيام</MenuItem>
                        <MenuItem value="1-7_days">من 1 - 7 أيام</MenuItem>
                        <MenuItem value="1-15_days">من 1 - 15 يوم</MenuItem>
                        <MenuItem value="pre_order">حجز مسبق</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                )}

                {/* Product Type Switches */}
                <Grid size={{ xs: 12 }}>
                  <Card sx={{ p: 2 }}>
                    <Typography variant="h6" gutterBottom>
                      إعدادات نوع المنتج
                    </Typography>
                    <Stack direction="row" spacing={4} flexWrap="wrap">
                      <FormControlLabel
                        control={
                          <Switch
                            checked={formData.digital}
                            onChange={(e) =>
                              setFormData((prev) => ({ ...prev, digital: e.target.checked }))
                            }
                          />
                        }
                        label="منتج رقمي"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={formData.downloadable}
                            onChange={(e) =>
                              setFormData((prev) => ({ ...prev, downloadable: e.target.checked }))
                            }
                          />
                        }
                        label="قابل للتحميل"
                      />
                      <FormControlLabel
                        control={
                          <Switch
                            checked={formData.requiresShipping}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                requiresShipping: e.target.checked,
                              }))
                            }
                          />
                        }
                        label="يتطلب شحن"
                      />
                    </Stack>
                  </Card>
                </Grid>
              </Grid>
            )}

            {/* Pricing Tab */}
            {activeTab === 1 && (
              <Grid container spacing={3}>
                {/* ERP Pricing */}
                <Grid size={{ xs: 12 }}>
                  <Typography variant="h6" gutterBottom>
                    <MoneyIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    التسعير من نظام ERP
                  </Typography>
                </Grid>

                {authAPI.canSeeCost() && (
                  <Grid size={{ xs: 12 }}>
                    <TextField
                      fullWidth
                      type="number"
                      label="سعر التكلفة (سعر الشراء)"
                      value={formData.cost}
                      onChange={handleInputChange('cost')}
                      placeholder="0.00"
                      helperText="سعر الشراء من المورد"
                      InputProps={{
                        startAdornment: <Typography sx={{ mr: 1 }}>ر.س</Typography>,
                      }}
                    />
                  </Grid>
                )}

                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="سعر الجملة"
                    value={formData.wholesalePrice}
                    onChange={handleInputChange('wholesalePrice')}
                    placeholder="0.00"
                    helperText="الحد الأدني للبيع"
                    InputProps={{
                      startAdornment: <Typography sx={{ mr: 1 }}>ر.س</Typography>,
                    }}
                  />
                </Grid>

                {/* Tax Settings for Wholesale Price */}
                <Grid size={{ xs: 12 }}>
                  <Card variant="outlined" sx={{ p: 2 }}>
                    <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                      إعدادات الضريبة لسعر الجملة
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid size={{ xs: 12 }}>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={formData.wholesalePriceIncludesTax || false}
                              onChange={(e) => {
                                setFormData((prev) => ({
                                  ...prev,
                                  wholesalePriceIncludesTax: e.target.checked,
                                  // إذا كان السعر شامل الضريبة، امسح نسبة الضريبة
                                  wholesaleTaxRate: e.target.checked ? '' : prev.wholesaleTaxRate,
                                }));
                              }}
                            />
                          }
                          label="السعر شامل الضريبة"
                        />
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: 'block', mt: 1 }}
                        >
                          {formData.wholesalePriceIncludesTax
                            ? 'السعر المدخل أعلاه شامل الضريبة'
                            : 'يمكنك إضافة نسبة الضريبة أدناه'}
                        </Typography>
                      </Grid>
                      {!formData.wholesalePriceIncludesTax && (
                        <Grid size={{ xs: 12 }}>
                          <TextField
                            fullWidth
                            type="number"
                            label="نسبة الضريبة (%)"
                            value={formData.wholesaleTaxRate || ''}
                            onChange={handleInputChange('wholesaleTaxRate')}
                            placeholder="15"
                            helperText="أدخل نسبة الضريبة (مثال: 15 للضريبة 15%)"
                            InputProps={{
                              endAdornment: <Typography sx={{ ml: 1 }}>%</Typography>,
                            }}
                          />
                          {formData.wholesalePrice && formData.wholesaleTaxRate && (
                            <Alert severity="info" sx={{ mt: 2 }}>
                              <Typography variant="body2">
                                السعر بدون ضريبة:{' '}
                                {formData.wholesalePrice
                                  ? parseFloat(formData.wholesalePrice).toLocaleString('en-US', {
                                      minimumFractionDigits: 2,
                                      maximumFractionDigits: 2,
                                    })
                                  : '0.00'}{' '}
                                ر.س
                                <br />
                                نسبة الضريبة:{' '}
                                {formData.wholesaleTaxRate
                                  ? parseFloat(formData.wholesaleTaxRate).toLocaleString('en-US')
                                  : '0'}
                                %
                                <br />
                                قيمة الضريبة:{' '}
                                {(
                                  (parseFloat(formData.wholesalePrice) *
                                    parseFloat(formData.wholesaleTaxRate)) /
                                  100
                                ).toLocaleString('en-US', {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                })}{' '}
                                ر.س
                                <br />
                                <strong>
                                  السعر الإجمالي (بعد الضريبة):{' '}
                                  {(
                                    parseFloat(formData.wholesalePrice) +
                                    (parseFloat(formData.wholesalePrice) *
                                      parseFloat(formData.wholesaleTaxRate)) /
                                      100
                                  ).toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  })}{' '}
                                  ر.س
                                </strong>
                              </Typography>
                            </Alert>
                          )}
                        </Grid>
                      )}
                      {formData.wholesalePriceIncludesTax && formData.wholesalePrice && (
                        <Grid size={{ xs: 12 }}>
                          <Alert severity="success" sx={{ mt: 1 }}>
                            <Typography variant="body2">
                              السعر المدخل (
                              {formData.wholesalePrice
                                ? parseFloat(formData.wholesalePrice).toLocaleString('en-US', {
                                    minimumFractionDigits: 2,
                                    maximumFractionDigits: 2,
                                  })
                                : '0.00'}{' '}
                              ر.س) شامل الضريبة
                            </Typography>
                          </Alert>
                        </Grid>
                      )}
                    </Grid>
                  </Card>
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="السعر المقترح"
                    value={formData.storeCostPrice}
                    onChange={handleInputChange('storeCostPrice')}
                    placeholder="0.00"
                    required
                    helperText="سعر اقتراح البيع - يظهر في المتجر الرئيسي"
                    InputProps={{
                      startAdornment: <Typography sx={{ mr: 1 }}>ر.س</Typography>,
                    }}
                  />
                </Grid>
              </Grid>
            )}

            {/* Product Options Tab */}
            {activeTab === 2 && (
              <Grid container spacing={3}>
                {/* Product Options Section */}
                <Grid size={{ xs: 12 }}>
                  <Divider sx={{ my: 3 }} />
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      mb: 3,
                    }}
                  >
                    <Typography variant="h6">
                      <DescriptionIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                      خيارات المنتج
                    </Typography>
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        setOpenProductOptionDialog(true);
                      }}
                    >
                      إضافة خيار جديد
                    </Button>
                  </Box>
                </Grid>

                {/* Select Product Option */}
                <Grid size={{ xs: 12 }}>
                  <Stack direction="row" spacing={1} alignItems="flex-start">
                    <FormControl fullWidth>
                      <InputLabel>اختر خيار منتج</InputLabel>
                      <Select
                        value={selectedOptionId}
                        label="اختر خيار منتج"
                        onChange={(e) => {
                          const optionId = e.target.value;
                          setSelectedOptionId('');

                          if (optionId) {
                            const selectedOption = availableProductOptions.find(
                              (opt) => opt.id === parseInt(optionId),
                            );
                            if (selectedOption) {
                              // التحقق من أن الخيار غير موجود بالفعل
                              const exists = formData.productOptions.find(
                                (opt) => opt.id === selectedOption.id,
                              );
                              if (!exists) {
                                // إضافة الخيار بقيم فارغة ليتمكن المستخدم من اختيارها
                                const optionWithValues = {
                                  ...selectedOption,
                                  values: [], // Start with empty values so user can select them manually
                                };
                                setFormData((prev) => ({
                                  ...prev,
                                  productOptions: [...prev.productOptions, optionWithValues],
                                }));
                                setSnackbar({
                                  open: true,
                                  severity: 'success',
                                });
                              } else {
                                setSnackbar({
                                  open: true,
                                  message: 'هذا الخيار موجود بالفعل',
                                  severity: 'warning',
                                });
                              }
                            }
                          }
                        }}
                        key={`product-option-select-${productOptionsRefreshKey}`}
                      >
                        <MenuItem value="">اختر خيار منتج</MenuItem>
                        {availableProductOptions.map((option) => (
                          <MenuItem key={option.id} value={option.id}>
                            {option.name?.ar || option.nameAr} ({option.name?.en || option.nameEn})
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Stack>
                </Grid>

                {/* Product Options List */}
                <Grid size={{ xs: 12 }}>
                  <Stack spacing={2}>
                    {formData.productOptions.map((option, optionIndex) => {
                      // الحصول على الخيار الأصلي من availableProductOptions للحصول على القيم المتاحة
                      const originalOption = availableProductOptions.find(
                        (opt) => opt.id === option.id,
                      );
                      const availableValues = originalOption?.values || [];

                      return (
                        <Card key={option.id || optionIndex} sx={{ p: 2 }}>
                          <Box
                            sx={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              mb: 2,
                            }}
                          >
                            <Box>
                              <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                                {option.name?.ar || option.nameAr}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {option.name?.en || option.nameEn}
                              </Typography>
                            </Box>
                            <Stack direction="row" spacing={1}>
                              <Button
                                size="small"
                                variant="outlined"
                                startIcon={<AddIcon />}
                                onClick={(e) => {
                                  e.currentTarget.blur();
                                  setSelectedOptionForValue({ optionId: option.id, optionIndex });
                                  setTimeout(() => {
                                    setOpenValueDialog(true);
                                  }, 300);
                                }}
                              >
                                إضافة قيمة
                              </Button>
                              <IconButton
                                size="small"
                                color="error"
                                onClick={() => {
                                  const newOptions = formData.productOptions.filter(
                                    (_, i) => i !== optionIndex,
                                  );
                                  setFormData((prev) => ({
                                    ...prev,
                                    productOptions: newOptions,
                                  }));
                                }}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Stack>
                          </Box>

                          {/* Available Values Selection Menu */}
                          {availableValues.length > 0 && (
                            <FormControl fullWidth sx={{ mb: 2 }}>
                              <InputLabel>اختر قيمة لإضافتها</InputLabel>
                              <Select
                                value={
                                  (formData.productOptions[optionIndex]?.selectedValueId || '') ===
                                  ''
                                    ? ''
                                    : formData.productOptions[optionIndex]?.selectedValueId || ''
                                }
                                label="اختر قيمة لإضافتها"
                                onChange={(e) => {
                                  const selectedValueId = e.target.value;
                                  if (selectedValueId && availableValues.length > 0) {
                                    const selectedValue = availableValues.find(
                                      (val) => val.id === selectedValueId,
                                    );
                                    if (selectedValue) {
                                      // التحقق من أن القيمة غير موجودة بالفعل
                                      const valueExists = option.values?.find(
                                        (val) => val.id === selectedValue.id,
                                      );
                                      if (!valueExists) {
                                        // إضافة القيمة مع الحقول المطلوبة
                                        const newValue = {
                                          id: selectedValue.id,
                                          valueAr: selectedValue.valueAr || '',
                                          valueEn: selectedValue.valueEn || '',
                                          quantity: selectedValue.quantity || 0,
                                          mainStoreQuantity: selectedValue.mainStoreQuantity || 0,
                                          suppliersQuantity: selectedValue.suppliersQuantity || 0,
                                          priceModifier: selectedValue.priceModifier || 0,
                                          barcode:
                                            selectedValue.barcode || generateRandomBarcode('EAN13'),
                                          required: selectedValue.required || false,
                                          // القيم الفرعية المرتبطة بالقيمة
                                          subValues: Array.isArray(selectedValue.subValues)
                                            ? []
                                            : [],
                                          selectedSubValueId: '',
                                        };
                                        const newOptions = [...formData.productOptions];
                                        if (!newOptions[optionIndex].values) {
                                          newOptions[optionIndex].values = [];
                                        }
                                        newOptions[optionIndex].values = [
                                          ...newOptions[optionIndex].values,
                                          newValue,
                                        ];
                                        // إعادة تعيين القيمة المحددة
                                        newOptions[optionIndex].selectedValueId = '';
                                        setFormData((prev) => ({
                                          ...prev,
                                          productOptions: newOptions,
                                        }));
                                      } else {
                                        setSnackbar({
                                          open: true,
                                          message: 'هذه القيمة موجودة بالفعل',
                                          severity: 'warning',
                                        });
                                        // إعادة تعيين القيمة المحددة
                                        const resetOptions = [...formData.productOptions];
                                        resetOptions[optionIndex].selectedValueId = '';
                                        setFormData((prev) => ({
                                          ...prev,
                                          productOptions: resetOptions,
                                        }));
                                      }
                                    }
                                  } else {
                                    // إعادة تعيين القيمة المحددة
                                    const resetOptions = [...formData.productOptions];
                                    resetOptions[optionIndex].selectedValueId = '';
                                    setFormData((prev) => ({
                                      ...prev,
                                      productOptions: resetOptions,
                                    }));
                                  }
                                }}
                              >
                                <MenuItem value="">اختر قيمة لإضافتها</MenuItem>
                                {availableValues
                                  .filter(
                                    (val) =>
                                      !option.values?.some(
                                        (existingVal) => existingVal.id === val.id,
                                      ),
                                  )
                                  .map((value) => (
                                    <MenuItem key={value.id} value={value.id}>
                                      {value.valueAr} ({value.valueEn})
                                    </MenuItem>
                                  ))}
                              </Select>
                            </FormControl>
                          )}

                          <Grid container spacing={2}>
                            {option.values?.map((value, valueIndex) => (
                              <Grid size={{ xs: 12 }} key={value.id || valueIndex}>
                                <Card variant="outlined" sx={{ p: 2 }}>
                                  <Grid container spacing={2} alignItems="center">
                                    <Grid size={{ xs: 12, md: 3 }}>
                                      <TextField
                                        fullWidth
                                        size="small"
                                        label="اسم القيمة (عربي)"
                                        value={value.valueAr || ''}
                                        onChange={(e) => {
                                          const newOptions = [...formData.productOptions];
                                          newOptions[optionIndex].values[valueIndex].valueAr =
                                            e.target.value;
                                          setFormData((prev) => ({
                                            ...prev,
                                            productOptions: newOptions,
                                          }));
                                        }}
                                        placeholder="مثال: أسود"
                                        required
                                      />
                                    </Grid>
                                    <Grid size={{ xs: 12, md: 3 }}>
                                      <TextField
                                        fullWidth
                                        size="small"
                                        label="اسم القيمة (إنجليزي)"
                                        value={value.valueEn || ''}
                                        onChange={(e) => {
                                          const newOptions = [...formData.productOptions];
                                          newOptions[optionIndex].values[valueIndex].valueEn =
                                            e.target.value;
                                          setFormData((prev) => ({
                                            ...prev,
                                            productOptions: newOptions,
                                          }));
                                        }}
                                        placeholder="e.g., Black"
                                        required
                                      />
                                    </Grid>
                                    <Grid size={{ xs: 12, md: 2 }}>
                                      <Stack spacing={1}>
                                        <TextField
                                          fullWidth
                                          size="small"
                                          type="number"
                                          label="المستودع الرئيسي"
                                          value={value.mainStoreQuantity || 0}
                                          onChange={(e) => {
                                            const newOptions = [...formData.productOptions];
                                            const newVal = parseInt(e.target.value) || 0;
                                            newOptions[optionIndex].values[
                                              valueIndex
                                            ].mainStoreQuantity = newVal;

                                            // Update total quantity for this variant
                                            const suppVal =
                                              newOptions[optionIndex].values[valueIndex]
                                                .suppliersQuantity || 0;
                                            newOptions[optionIndex].values[valueIndex].quantity =
                                              newVal + suppVal;

                                            // Calculate total main store stock from ALL options
                                            let totalMainStock = 0;
                                            newOptions.forEach((opt) => {
                                              if (opt.values) {
                                                opt.values.forEach((val) => {
                                                  totalMainStock += val.mainStoreQuantity || 0;
                                                });
                                              }
                                            });

                                            setFormData((prev) => ({
                                              ...prev,
                                              productOptions: newOptions,
                                              mainStoreStock: totalMainStock,
                                            }));
                                          }}
                                          placeholder="0"
                                        />
                                        <TextField
                                          fullWidth
                                          size="small"
                                          type="number"
                                          label="مستودع الموردين"
                                          value={value.suppliersQuantity || 0}
                                          onChange={(e) => {
                                            const newOptions = [...formData.productOptions];
                                            const newVal = parseInt(e.target.value) || 0;
                                            newOptions[optionIndex].values[
                                              valueIndex
                                            ].suppliersQuantity = newVal;

                                            // Update total quantity for this variant
                                            const mainVal =
                                              newOptions[optionIndex].values[valueIndex]
                                                .mainStoreQuantity || 0;
                                            newOptions[optionIndex].values[valueIndex].quantity =
                                              mainVal + newVal;

                                            setFormData((prev) => ({
                                              ...prev,
                                              productOptions: newOptions,
                                            }));
                                          }}
                                          placeholder="0"
                                        />
                                        <Typography
                                          variant="caption"
                                          sx={{ color: 'text.secondary', px: 1 }}
                                        >
                                          الإجمالي: {value.quantity || 0}
                                        </Typography>
                                      </Stack>
                                    </Grid>
                                    <Grid size={{ xs: 12, md: 2 }}>
                                      <TextField
                                        fullWidth
                                        size="small"
                                        type="number"
                                        label="تعديل السعر (ر.س)"
                                        value={value.priceModifier || 0}
                                        onChange={(e) => {
                                          const newOptions = [...formData.productOptions];
                                          newOptions[optionIndex].values[valueIndex].priceModifier =
                                            parseFloat(e.target.value) || 0;
                                          setFormData((prev) => ({
                                            ...prev,
                                            productOptions: newOptions,
                                          }));
                                        }}
                                        placeholder="0"
                                        InputProps={{
                                          startAdornment: (
                                            <Typography sx={{ mr: 1, fontSize: '0.875rem' }}>
                                              {value.priceModifier >= 0 ? '+' : ''}
                                            </Typography>
                                          ),
                                        }}
                                      />
                                    </Grid>
                                    <Grid size={{ xs: 12, md: 2 }}>
                                      <TextField
                                        fullWidth
                                        size="small"
                                        label="الباركود"
                                        value={value.barcode || ''}
                                        onChange={(e) => {
                                          const newOptions = [...formData.productOptions];
                                          newOptions[optionIndex].values[valueIndex].barcode =
                                            e.target.value;
                                          setFormData((prev) => ({
                                            ...prev,
                                            productOptions: newOptions,
                                          }));
                                        }}
                                        placeholder="سيتم توليده تلقائياً"
                                        InputProps={{
                                          endAdornment: (
                                            <Stack direction="row" spacing={0} alignItems="center">
                                              <IconButton
                                                size="small"
                                                onClick={() => {
                                                  const newBarcode = generateRandomBarcode('EAN13');
                                                  const newOptions = [...formData.productOptions];
                                                  newOptions[optionIndex].values[
                                                    valueIndex
                                                  ].barcode = newBarcode;
                                                  setFormData((prev) => ({
                                                    ...prev,
                                                    productOptions: newOptions,
                                                  }));
                                                }}
                                                sx={{ p: 0.5 }}
                                              >
                                                <RefreshIcon fontSize="small" />
                                              </IconButton>
                                              <IconButton
                                                size="small"
                                                onClick={() => handlePrintBarcode(value.barcode)}
                                                disabled={!value.barcode}
                                                sx={{ p: 0.5 }}
                                                title="طباعة الباركود"
                                              >
                                                <PrintIcon fontSize="small" />
                                              </IconButton>
                                            </Stack>
                                          ),
                                        }}
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') e.preventDefault();
                                        }}
                                      />
                                    </Grid>
                                    <Grid size={{ xs: 12, md: 2 }}>
                                      <FormControlLabel
                                        control={
                                          <Switch
                                            checked={value.required || false}
                                            onChange={(e) => {
                                              const newOptions = [...formData.productOptions];
                                              newOptions[optionIndex].values[valueIndex].required =
                                                e.target.checked;
                                              setFormData((prev) => ({
                                                ...prev,
                                                productOptions: newOptions,
                                              }));
                                            }}
                                            size="small"
                                          />
                                        }
                                        label="مطلوب"
                                        sx={{ m: 0 }}
                                      />
                                    </Grid>
                                    <Grid size={{ xs: 12, md: 1 }}>
                                      <IconButton
                                        size="small"
                                        color="error"
                                        onClick={() => {
                                          const newOptions = [...formData.productOptions];
                                          newOptions[optionIndex].values = newOptions[
                                            optionIndex
                                          ].values.filter((_, i) => i !== valueIndex);
                                          if (newOptions[optionIndex].values.length === 0) {
                                            newOptions.splice(optionIndex, 1);
                                          }
                                          setFormData((prev) => ({
                                            ...prev,
                                            productOptions: newOptions,
                                          }));
                                        }}
                                      >
                                        <DeleteIcon />
                                      </IconButton>
                                    </Grid>
                                  </Grid>

                                  {/* اختيار قيمة فرعية إن وُجدت */}
                                  {(() => {
                                    const originalOption = availableProductOptions.find(
                                      (opt) => opt.id === option.id,
                                    );
                                    const originalValue = originalOption?.values?.find(
                                      (v) => v.id === value.id,
                                    );
                                    const availableSubValues = originalValue?.subValues || [];
                                    return availableSubValues.length > 0 ? (
                                      <Box sx={{ mt: 2 }}>
                                        <FormControl fullWidth sx={{ mb: 2 }}>
                                          <InputLabel>اختر قيمة فرعية لإضافتها</InputLabel>
                                          <Select
                                            value={value.selectedSubValueId || ''}
                                            label="اختر قيمة فرعية لإضافتها"
                                            onChange={(e) => {
                                              const selectedSubId = e.target.value;
                                              const newOptions = [...formData.productOptions];
                                              const targetValue =
                                                newOptions[optionIndex].values[valueIndex];
                                              // عند عدم اختيار شيء: إعادة التعيين
                                              if (!selectedSubId) {
                                                targetValue.selectedSubValueId = '';
                                                setFormData((prev) => ({
                                                  ...prev,
                                                  productOptions: newOptions,
                                                }));
                                                return;
                                              }
                                              const sub = availableSubValues.find(
                                                (sv) => sv.id === selectedSubId,
                                              );
                                              if (!sub) return;
                                              const exists = (targetValue.subValues || []).some(
                                                (sv) => sv.id === sub.id,
                                              );
                                              if (!exists) {
                                                // إضافة القيمة الفرعية مع الحقول المطلوبة
                                                const newSub = {
                                                  id: sub.id,
                                                  valueAr: sub.valueAr || '',
                                                  valueEn: sub.valueEn || '',
                                                  quantity: sub.quantity || 0,
                                                  priceModifier: sub.priceModifier || 0,
                                                  barcode:
                                                    sub.barcode || generateRandomBarcode('EAN13'),
                                                  required: sub.required || false,
                                                };
                                                targetValue.subValues = Array.isArray(
                                                  targetValue.subValues,
                                                )
                                                  ? [...targetValue.subValues, newSub]
                                                  : [newSub];
                                              }
                                              targetValue.selectedSubValueId = '';
                                              setFormData((prev) => ({
                                                ...prev,
                                                productOptions: newOptions,
                                              }));
                                            }}
                                          >
                                            <MenuItem value="">اختر قيمة فرعية لإضافتها</MenuItem>
                                            {availableSubValues
                                              .filter(
                                                (sv) =>
                                                  !(value.subValues || []).some(
                                                    (added) => added.id === sv.id,
                                                  ),
                                              )
                                              .map((sv) => (
                                                <MenuItem key={sv.id} value={sv.id}>
                                                  {sv.valueAr} ({sv.valueEn})
                                                </MenuItem>
                                              ))}
                                          </Select>
                                        </FormControl>

                                        {/* عرض القيم الفرعية المضافة للقيمة */}
                                        {(value.subValues || []).length > 0 && (
                                          <Grid container spacing={2}>
                                            {value.subValues.map((sub, subIdx) => (
                                              <Grid size={{ xs: 12 }} key={sub.id || subIdx}>
                                                <Card variant="outlined" sx={{ p: 2 }}>
                                                  <Grid container spacing={2} alignItems="center">
                                                    <Grid size={{ xs: 12, md: 3 }}>
                                                      <TextField
                                                        fullWidth
                                                        size="small"
                                                        label="اسم القيمة الفرعية (عربي)"
                                                        value={sub.valueAr || ''}
                                                        onChange={(e) => {
                                                          const newOptions = [
                                                            ...formData.productOptions,
                                                          ];
                                                          newOptions[optionIndex].values[
                                                            valueIndex
                                                          ].subValues[subIdx].valueAr =
                                                            e.target.value;
                                                          setFormData((prev) => ({
                                                            ...prev,
                                                            productOptions: newOptions,
                                                          }));
                                                        }}
                                                        placeholder="مثال: أسود مطفي"
                                                      />
                                                    </Grid>
                                                    <Grid size={{ xs: 12, md: 3 }}>
                                                      <TextField
                                                        fullWidth
                                                        size="small"
                                                        label="اسم القيمة الفرعية (إنجليزي)"
                                                        value={sub.valueEn || ''}
                                                        onChange={(e) => {
                                                          const newOptions = [
                                                            ...formData.productOptions,
                                                          ];
                                                          newOptions[optionIndex].values[
                                                            valueIndex
                                                          ].subValues[subIdx].valueEn =
                                                            e.target.value;
                                                          setFormData((prev) => ({
                                                            ...prev,
                                                            productOptions: newOptions,
                                                          }));
                                                        }}
                                                        placeholder="e.g., Matte Black"
                                                      />
                                                    </Grid>
                                                    <Grid size={{ xs: 12, md: 2 }}>
                                                      <TextField
                                                        fullWidth
                                                        size="small"
                                                        type="number"
                                                        label="الكمية"
                                                        value={sub.quantity || 0}
                                                        onChange={(e) => {
                                                          const newOptions = [
                                                            ...formData.productOptions,
                                                          ];
                                                          newOptions[optionIndex].values[
                                                            valueIndex
                                                          ].subValues[subIdx].quantity =
                                                            parseInt(e.target.value) || 0;
                                                          setFormData((prev) => ({
                                                            ...prev,
                                                            productOptions: newOptions,
                                                          }));
                                                        }}
                                                        placeholder="0"
                                                      />
                                                    </Grid>
                                                    <Grid size={{ xs: 12, md: 2 }}>
                                                      <TextField
                                                        fullWidth
                                                        size="small"
                                                        type="number"
                                                        label="تعديل السعر (ر.س)"
                                                        value={sub.priceModifier || 0}
                                                        onChange={(e) => {
                                                          const newOptions = [
                                                            ...formData.productOptions,
                                                          ];
                                                          newOptions[optionIndex].values[
                                                            valueIndex
                                                          ].subValues[subIdx].priceModifier =
                                                            parseFloat(e.target.value) || 0;
                                                          setFormData((prev) => ({
                                                            ...prev,
                                                            productOptions: newOptions,
                                                          }));
                                                        }}
                                                        placeholder="0"
                                                      />
                                                    </Grid>
                                                    <Grid size={{ xs: 12, md: 2 }}>
                                                      <TextField
                                                        fullWidth
                                                        size="small"
                                                        label="الباركود"
                                                        value={sub.barcode || ''}
                                                        onChange={(e) => {
                                                          const newOptions = [
                                                            ...formData.productOptions,
                                                          ];
                                                          newOptions[optionIndex].values[
                                                            valueIndex
                                                          ].subValues[subIdx].barcode =
                                                            e.target.value;
                                                          setFormData((prev) => ({
                                                            ...prev,
                                                            productOptions: newOptions,
                                                          }));
                                                        }}
                                                        placeholder="سيتم توليده تلقائياً"
                                                        InputProps={{
                                                          endAdornment: (
                                                            <Stack
                                                              direction="row"
                                                              spacing={0}
                                                              alignItems="center"
                                                            >
                                                              <IconButton
                                                                size="small"
                                                                onClick={() => {
                                                                  const newBarcode =
                                                                    generateRandomBarcode('EAN13');
                                                                  const newOptions = [
                                                                    ...formData.productOptions,
                                                                  ];
                                                                  newOptions[optionIndex].values[
                                                                    valueIndex
                                                                  ].subValues[subIdx].barcode =
                                                                    newBarcode;
                                                                  setFormData((prev) => ({
                                                                    ...prev,
                                                                    productOptions: newOptions,
                                                                  }));
                                                                }}
                                                                sx={{ p: 0.5 }}
                                                              >
                                                                <RefreshIcon fontSize="small" />
                                                              </IconButton>
                                                              <IconButton
                                                                size="small"
                                                                onClick={() =>
                                                                  handlePrintBarcode(sub.barcode)
                                                                }
                                                                disabled={!sub.barcode}
                                                                sx={{ p: 0.5 }}
                                                                title="طباعة الباركود"
                                                              >
                                                                <PrintIcon fontSize="small" />
                                                              </IconButton>
                                                            </Stack>
                                                          ),
                                                        }}
                                                        onKeyDown={(e) => {
                                                          if (e.key === 'Enter') e.preventDefault();
                                                        }}
                                                      />
                                                    </Grid>
                                                    <Grid size={{ xs: 12, md: 2 }}>
                                                      <FormControlLabel
                                                        control={
                                                          <Switch
                                                            checked={sub.required || false}
                                                            onChange={(e) => {
                                                              const newOptions = [
                                                                ...formData.productOptions,
                                                              ];
                                                              newOptions[optionIndex].values[
                                                                valueIndex
                                                              ].subValues[subIdx].required =
                                                                e.target.checked;
                                                              setFormData((prev) => ({
                                                                ...prev,
                                                                productOptions: newOptions,
                                                              }));
                                                            }}
                                                            size="small"
                                                          />
                                                        }
                                                        label="مطلوب"
                                                        sx={{ m: 0 }}
                                                      />
                                                    </Grid>
                                                    <Grid size={{ xs: 12, md: 1 }}>
                                                      <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => {
                                                          const newOptions = [
                                                            ...formData.productOptions,
                                                          ];
                                                          newOptions[optionIndex].values[
                                                            valueIndex
                                                          ].subValues = (
                                                            newOptions[optionIndex].values[
                                                              valueIndex
                                                            ].subValues || []
                                                          ).filter((_, i) => i !== subIdx);
                                                          setFormData((prev) => ({
                                                            ...prev,
                                                            productOptions: newOptions,
                                                          }));
                                                        }}
                                                      >
                                                        <DeleteIcon />
                                                      </IconButton>
                                                    </Grid>
                                                  </Grid>
                                                </Card>
                                              </Grid>
                                            ))}
                                          </Grid>
                                        )}
                                      </Box>
                                    ) : null;
                                  })()}
                                </Card>
                              </Grid>
                            ))}
                          </Grid>
                        </Card>
                      );
                    })}
                  </Stack>
                </Grid>

                {/* Warranty */}
                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    معلومات الضمان
                  </Typography>
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="وصف الضمان"
                    value={formData.warranty}
                    onChange={handleInputChange('warranty')}
                    placeholder="تفاصيل الضمان..."
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="فترة الضمان"
                    value={formData.warrantyPeriod}
                    onChange={handleInputChange('warrantyPeriod')}
                    placeholder="مثلا, 1 سنة, 2 سنة"
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <FormControl fullWidth>
                    <InputLabel>نوع الضمان</InputLabel>
                    <Select
                      value={formData.warrantyType}
                      label="نوع الضمان"
                      onChange={handleInputChange('warrantyType')}
                    >
                      <MenuItem value="manufacturer">المصنع</MenuItem>
                      <MenuItem value="seller">البائع</MenuItem>
                      <MenuItem value="extended">ممتد</MenuItem>
                      <MenuItem value="none">بدون ضمان</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            )}

            {/* Specifications Tab */}
            {activeTab === 3 && (
              <Grid container spacing={3}>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="h6" gutterBottom>
                    <StarIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    مواصفات المنتج
                  </Typography>
                  <Alert severity="info" sx={{ mb: 3 }}>
                    <Typography variant="body2">
                      قم بإضافة المواصفات الفنية للمنتج مثل الحجم، الوزن، الألوان المتاحة، وغيرها من
                      الخصائص المهمة التي تساعد العملاء في اتخاذ قرار الشراء.
                    </Typography>
                  </Alert>
                </Grid>

                <Grid size={{ xs: 12 }}>
                  {/* Action Bar */}
                  <Grid container spacing={2} alignItems="center" sx={{ mb: 3 }}>
                    <Grid size={{ xs: 12, md: 8 }}>
                      <Autocomplete
                        multiple
                        disableCloseOnSelect
                        options={availableSpecifications}
                        getOptionLabel={(option) => {
                          const nameAr = option.name?.ar || option.nameAr || '';
                          const nameEn = option.name?.en || option.nameEn || '';
                          return nameAr && nameEn
                            ? `${nameAr} - ${nameEn}`
                            : nameAr || nameEn || '';
                        }}
                        value={availableSpecifications.filter((option) =>
                          formData.specifications.some(
                            (spec) =>
                              (spec.name?.ar === option.name?.ar ||
                                spec.name?.ar === option.nameAr) &&
                              (spec.name?.en === option.name?.en ||
                                spec.name?.en === option.nameEn),
                          ),
                        )}
                        onChange={(event, newValue) => {
                          // newValue is an array of selected availableSpecification objects
                          setFormData((prev) => {
                            const currentSpecs = prev.specifications;

                            // Map newValue to specification objects
                            const newSpecificationsState = newValue.map((selectedOption) => {
                              // Check if this spec was already selected to preserve its values
                              const existing = currentSpecs.find(
                                (spec) =>
                                  (spec.name?.ar === selectedOption.name?.ar ||
                                    spec.name?.ar === selectedOption.nameAr) &&
                                  (spec.name?.en === selectedOption.name?.en ||
                                    spec.name?.en === selectedOption.nameEn),
                              );

                              if (existing) {
                                return existing;
                              } else {
                                // Initialize new spec
                                return {
                                  name: {
                                    ar: selectedOption.name?.ar || selectedOption.nameAr || '',
                                    en: selectedOption.name?.en || selectedOption.nameEn || '',
                                  },
                                  value: [],
                                };
                              }
                            });

                            return {
                              ...prev,
                              specifications: newSpecificationsState,
                            };
                          });
                        }}
                        renderInput={(params) => (
                          <TextField
                            {...params}
                            label="اختر مواصفات لإضافتها للمنتج"
                            placeholder={
                              formData.specifications.length === 0 ? 'اختر مواصفات...' : ''
                            }
                            fullWidth
                            InputProps={{
                              ...params.InputProps,
                              startAdornment: (
                                <>
                                  <InputAdornment position="start">
                                    <SearchIcon color="action" />
                                  </InputAdornment>
                                  {params.InputProps.startAdornment}
                                </>
                              ),
                            }}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, md: 4 }}>
                      <Button
                        variant="contained"
                        startIcon={<AddIcon />}
                        onClick={() => setOpenSpecDialog(true)}
                        fullWidth
                        size="large"
                        sx={{ height: 56 }}
                      >
                        إضافة مواصفة جديدة
                      </Button>
                    </Grid>
                  </Grid>

                  {/* Added Specifications List */}
                  {formData.specifications.length > 0 ? (
                    <Stack spacing={2}>
                      {formData.specifications.map((spec, index) => {
                        const currentNameAr = spec.name?.ar;
                        const matchedSpec = availableSpecifications.find(
                          (s) => s.name?.ar === currentNameAr || s.nameAr === currentNameAr,
                        );
                        const presetValues = matchedSpec?.values || [];

                        return (
                          <Card key={index} sx={{ p: 2 }}>
                            <Typography
                              variant="subtitle1"
                              gutterBottom
                              sx={{ fontWeight: 'bold', mb: 1 }}
                            >
                              {spec.name?.ar} {spec.name?.en && `- ${spec.name.en}`}
                            </Typography>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <Autocomplete
                                multiple
                                freeSolo
                                fullWidth
                                options={presetValues}
                                getOptionLabel={(option) => {
                                  if (typeof option === 'string') return option;
                                  const valAr = option.ar || option.valueAr || '';
                                  const valEn = option.en || option.valueEn || '';
                                  return valAr && valEn
                                    ? `${valAr} - ${valEn}`
                                    : valAr || valEn || '';
                                }}
                                isOptionEqualToValue={(option, value) => {
                                  if (typeof option === 'string' || typeof value === 'string') {
                                    return option === value;
                                  }
                                  // Compare localized values.
                                  // This checks if the arabic or english value matches.
                                  return (
                                    (option.ar === value.ar && !!option.ar) ||
                                    (option.en === value.en && !!option.en)
                                  );
                                }}
                                value={Array.isArray(spec.value) ? spec.value : []}
                                onChange={(event, newValue) => {
                                  const newSpecs = [...formData.specifications];
                                  const formattedValues = newValue.map((val) => {
                                    if (typeof val === 'string') {
                                      return { ar: val, en: val };
                                    }
                                    return {
                                      ar: val.ar || '',
                                      en: val.en || '',
                                    };
                                  });
                                  newSpecs[index].value = formattedValues;
                                  setFormData((prev) => ({ ...prev, specifications: newSpecs }));
                                }}
                                renderInput={(params) => (
                                  <TextField
                                    {...params}
                                    label="اختر قيم المواصفة"
                                    placeholder="اختر قيمة..."
                                    fullWidth
                                    size="small"
                                  />
                                )}
                              />
                              <IconButton
                                color="error"
                                onClick={() => {
                                  const newSpecs = formData.specifications.filter(
                                    (_, i) => i !== index,
                                  );
                                  setFormData((prev) => ({ ...prev, specifications: newSpecs }));
                                }}
                              >
                                <DeleteIcon />
                              </IconButton>
                            </Stack>
                          </Card>
                        );
                      })}
                    </Stack>
                  ) : (
                    <Box
                      sx={{
                        textAlign: 'center',
                        py: 4,
                        bgcolor: 'background.paper',
                        borderRadius: 1,
                        border: '1px dashed',
                        borderColor: 'divider',
                      }}
                    >
                      <Typography color="text.secondary">لا توجد مواصفات مضافة للمنتج</Typography>
                    </Box>
                  )}
                </Grid>
              </Grid>
            )}

            {/* Inventory Tab */}
            {activeTab === 4 && (
              <Grid container spacing={3}>
                {/* Stock Management */}
                <Grid size={{ xs: 12 }}>
                  <Typography variant="h6" gutterBottom>
                    <InventoryIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    إدارة المخزون
                  </Typography>
                </Grid>

                {/* Main Store Stock */}
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="الكمية في المخزن الرئيسي"
                    value={formData.mainStoreStock}
                    onChange={handleMainStoreStockChange}
                    placeholder="0"
                    helperText="الكمية المتاحة في المخزن الرئيسي"
                  />
                </Grid>

                {/* Suppliers Stock */}
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="الكمية في مخزن الموردين"
                    value={formData.suppliersStock}
                    onChange={handleSuppliersStockChange}
                    placeholder="0"
                    helperText="الكمية المتاحة في مخزن الموردين"
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 12 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="كمية حد الطلب"
                    value={formData.minStock}
                    onChange={handleInputChange('minStock')}
                    placeholder="0"
                    helperText="كمية حد الطلب للتنبيه بالمخزون"
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 12 }}>
                  <TextField
                    fullWidth
                    type="number"
                    label="المخزون الأقصى"
                    value={formData.maxStock}
                    onChange={handleInputChange('maxStock')}
                    placeholder="0"
                    helperText="الحد الأقصى للمخزون المسموح به"
                  />
                </Grid>

                {/* Physical Properties */}
                <Grid size={{ xs: 12 }}>
                  <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                    <SettingsIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    الخصائص الفيزيائية
                  </Typography>
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="الوزن"
                    value={formData.weight}
                    onChange={handleInputChange('weight')}
                    placeholder="0.0"
                    helperText="وزن المنتج لحساب الشحن"
                    InputProps={{
                      endAdornment: <Typography sx={{ ml: 1 }}>kg</Typography>,
                    }}
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <FormControl fullWidth>
                    <InputLabel>وحدة القياس</InputLabel>
                    <Select
                      value={formData.unit}
                      label="وحدة القياس"
                      onChange={handleInputChange('unit')}
                    >
                      <MenuItem value="piece">قطعة</MenuItem>
                      <MenuItem value="kg">كيلوجرام</MenuItem>
                      <MenuItem value="g">جرام</MenuItem>
                      <MenuItem value="liter">لتر</MenuItem>
                      <MenuItem value="ml">مليلتر</MenuItem>
                      <MenuItem value="meter">متر</MenuItem>
                      <MenuItem value="cm">سنتيمتر</MenuItem>
                      <MenuItem value="box">علبة</MenuItem>
                      <MenuItem value="pack">حزمة</MenuItem>
                      <MenuItem value="set">مجموعة</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                {/* Dimensions */}
                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    الأبعاد الفيزيائية
                  </Typography>
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="الطول"
                    value={formData.dimensions.length}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        dimensions: { ...prev.dimensions, length: e.target.value },
                      }))
                    }
                    placeholder="0"
                    helperText="الطول بالسنتيمتر"
                    InputProps={{
                      endAdornment: <Typography sx={{ ml: 1 }}>cm</Typography>,
                    }}
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="العرض"
                    value={formData.dimensions.width}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        dimensions: { ...prev.dimensions, width: e.target.value },
                      }))
                    }
                    placeholder="0"
                    helperText="العرض بالسنتيمتر"
                    InputProps={{
                      endAdornment: <Typography sx={{ ml: 1 }}>cm</Typography>,
                    }}
                  />
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="الإرتفاع"
                    value={formData.dimensions.height}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        dimensions: { ...prev.dimensions, height: e.target.value },
                      }))
                    }
                    placeholder="0"
                    helperText="الإرتفاع بالسنتيمتر"
                    InputProps={{
                      endAdornment: <Typography sx={{ ml: 1 }}>cm</Typography>,
                    }}
                  />
                </Grid>

                {/* Stock Alerts */}
                <Grid size={{ xs: 12 }}>
                  <Alert severity="info" sx={{ mt: 2 }}>
                    <Box>
                      <Typography variant="body2" component="div">
                        <strong>تنبيه المخزون:</strong> سيتم إعلامك عندما ينخفض المخزون أدنى الحد
                        الأدنى.
                      </Typography>
                      {formData.stock &&
                        formData.minStock &&
                        parseFloat(formData.stock) <= parseFloat(formData.minStock) && (
                          <Typography
                            variant="body2"
                            sx={{ mt: 1, color: 'error.main', fontWeight: 'bold' }}
                          >
                            ⚠️ المخزون الحالي هو أو أدنى الحد الأدنى!
                          </Typography>
                        )}
                    </Box>
                  </Alert>
                </Grid>
              </Grid>
            )}

            {/* Offers & Promotions Tab */}
            {activeTab === 5 && (
              <Grid container spacing={3}>
                <Grid size={{ xs: 12 }}>
                  <Typography variant="h6" gutterBottom>
                    <DiscountIcon sx={{ mr: 1, verticalAlign: 'middle' }} />
                    العروض والترويجات
                  </Typography>
                </Grid>

                {/* Special Offers */}
                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    العروض الخاصة
                  </Typography>
                  <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={() => {
                      const newOffer = {
                        special_offers_title: '',
                        special_offers_description: '',
                        special_offers_price: '',
                        special_offers_type: 'percentage', // percentage or fixed
                        special_offers_startdate: '',
                        special_offers_enddate: '',
                        special_offers_stop: false,
                      };
                      setFormData((prev) => ({
                        ...prev,
                        specialOffers: [...prev.specialOffers, newOffer],
                      }));
                    }}
                    sx={{ mb: 2 }}
                  >
                    إضافة عرض خاص
                  </Button>

                  {formData.specialOffers.map((offer, index) => (
                    <Card key={index} sx={{ p: 2, mb: 2 }}>
                      <Grid container spacing={2}>
                        <Grid size={{ xs: 12, md: 6 }}>
                          <TextField
                            fullWidth
                            label="عنوان العرض"
                            value={offer.special_offers_title}
                            onChange={(e) => {
                              const newOffers = [...formData.specialOffers];
                              newOffers[index].special_offers_title = e.target.value;
                              setFormData((prev) => ({ ...prev, specialOffers: newOffers }));
                            }}
                            placeholder="مثلا, عرض الصيف, الجمعة السوداء"
                          />
                        </Grid>
                        <Grid size={{ xs: 12, md: 3 }}>
                          <FormControl fullWidth>
                            <InputLabel>نوع الخصم</InputLabel>
                            <Select
                              value={offer.special_offers_type || 'percentage'}
                              label="نوع الخصم"
                              onChange={(e) => {
                                const newOffers = [...formData.specialOffers];
                                newOffers[index].special_offers_type = e.target.value;
                                // إعادة تعيين قيمة الخصم عند تغيير النوع
                                newOffers[index].special_offers_price = '';
                                setFormData((prev) => ({ ...prev, specialOffers: newOffers }));
                              }}
                            >
                              <MenuItem value="percentage">نسبة مئوية (%)</MenuItem>
                              <MenuItem value="fixed">مبلغ ثابت (ر.س)</MenuItem>
                            </Select>
                          </FormControl>
                        </Grid>
                        <Grid size={{ xs: 12, md: 3 }}>
                          <TextField
                            fullWidth
                            type="number"
                            label={
                              offer.special_offers_type === 'fixed' ? 'الخصم (ر.س)' : 'الخصم (%)'
                            }
                            value={offer.special_offers_price}
                            onChange={(e) => {
                              const newOffers = [...formData.specialOffers];
                              newOffers[index].special_offers_price = e.target.value;
                              setFormData((prev) => ({ ...prev, specialOffers: newOffers }));
                            }}
                            placeholder="0"
                            InputProps={{
                              endAdornment: (
                                <Typography sx={{ ml: 1, fontSize: '0.875rem' }}>
                                  {offer.special_offers_type === 'fixed' ? 'ر.س' : '%'}
                                </Typography>
                              ),
                            }}
                            helperText={
                              offer.special_offers_type === 'fixed'
                                ? 'مبلغ ثابت يخصم من السعر'
                                : 'نسبة مئوية من السعر'
                            }
                          />
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                          <TextField
                            fullWidth
                            multiline
                            rows={2}
                            label="وصف العرض"
                            value={offer.special_offers_description}
                            onChange={(e) => {
                              const newOffers = [...formData.specialOffers];
                              newOffers[index].special_offers_description = e.target.value;
                              setFormData((prev) => ({ ...prev, specialOffers: newOffers }));
                            }}
                            placeholder="وصف تفاصيل العرض..."
                          />
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                          <TextField
                            fullWidth
                            type="date"
                            label="تاريخ البدء"
                            value={offer.special_offers_startdate}
                            onChange={(e) => {
                              const newOffers = [...formData.specialOffers];
                              newOffers[index].special_offers_startdate = e.target.value;
                              setFormData((prev) => ({ ...prev, specialOffers: newOffers }));
                            }}
                            InputLabelProps={{ shrink: true }}
                          />
                        </Grid>
                        <Grid size={{ xs: 12, md: 6 }}>
                          <TextField
                            fullWidth
                            type="date"
                            label="تاريخ الانتهاء"
                            value={offer.special_offers_enddate}
                            onChange={(e) => {
                              const newOffers = [...formData.specialOffers];
                              newOffers[index].special_offers_enddate = e.target.value;
                              setFormData((prev) => ({ ...prev, specialOffers: newOffers }));
                            }}
                            InputLabelProps={{ shrink: true }}
                          />
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                          <Stack
                            direction="row"
                            spacing={2}
                            justifyContent="space-between"
                            alignItems="center"
                          >
                            <FormControlLabel
                              control={
                                <Switch
                                  checked={offer.special_offers_stop}
                                  onChange={(e) => {
                                    const newOffers = [...formData.specialOffers];
                                    newOffers[index].special_offers_stop = e.target.checked;
                                    setFormData((prev) => ({ ...prev, specialOffers: newOffers }));
                                  }}
                                />
                              }
                              label="إيقاف العرض"
                            />
                            <IconButton
                              color="error"
                              onClick={() => {
                                const newOffers = formData.specialOffers.filter(
                                  (_, i) => i !== index,
                                );
                                setFormData((prev) => ({ ...prev, specialOffers: newOffers }));
                              }}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Stack>
                        </Grid>
                      </Grid>
                    </Card>
                  ))}
                </Grid>

                {/* Bundle Offers */}
                <Grid size={{ xs: 12 }}>
                  <Typography variant="subtitle1" gutterBottom>
                    عروض الباقات
                  </Typography>
                  <Button
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={() => {
                      const newBundle = {
                        bundle_offers_title: '',
                        bundle_offers_products: [],
                        bundle_offers_price: '',
                        bundle_offers_type: 'percentage', // percentage or fixed
                        bundle_offers_active: false,
                      };
                      setFormData((prev) => ({
                        ...prev,
                        bundleOffers: [...prev.bundleOffers, newBundle],
                      }));
                    }}
                    sx={{ mb: 2 }}
                  >
                    إضافة عرض باقة
                  </Button>

                  {formData.bundleOffers.map((bundle, index) => (
                    <Card key={index} sx={{ p: 2, mb: 2 }}>
                      <Grid container spacing={2}>
                        <Grid size={{ xs: 12, md: 6 }}>
                          <TextField
                            fullWidth
                            label="عنوان الباقة"
                            value={bundle.bundle_offers_title}
                            onChange={(e) => {
                              const newBundles = [...formData.bundleOffers];
                              newBundles[index].bundle_offers_title = e.target.value;
                              setFormData((prev) => ({ ...prev, bundleOffers: newBundles }));
                            }}
                            placeholder="مثلا, باقة الكمبيوتر والفأرة"
                          />
                        </Grid>
                        <Grid size={{ xs: 12, md: 3 }}>
                          <FormControl fullWidth>
                            <InputLabel>نوع الخصم</InputLabel>
                            <Select
                              value={bundle.bundle_offers_type || 'percentage'}
                              label="نوع الخصم"
                              onChange={(e) => {
                                const newBundles = [...formData.bundleOffers];
                                newBundles[index].bundle_offers_type = e.target.value;
                                // إعادة تعيين قيمة الخصم عند تغيير النوع
                                newBundles[index].bundle_offers_price = '';
                                setFormData((prev) => ({ ...prev, bundleOffers: newBundles }));
                              }}
                            >
                              <MenuItem value="percentage">نسبة مئوية (%)</MenuItem>
                              <MenuItem value="fixed">مبلغ ثابت (ر.س)</MenuItem>
                            </Select>
                          </FormControl>
                        </Grid>
                        <Grid size={{ xs: 12, md: 3 }}>
                          <TextField
                            fullWidth
                            type="number"
                            label={
                              bundle.bundle_offers_type === 'fixed'
                                ? 'خصم الباقة (ر.س)'
                                : 'خصم الباقة (%)'
                            }
                            value={bundle.bundle_offers_price}
                            onChange={(e) => {
                              const newBundles = [...formData.bundleOffers];
                              newBundles[index].bundle_offers_price = e.target.value;
                              setFormData((prev) => ({ ...prev, bundleOffers: newBundles }));
                            }}
                            placeholder="0"
                            InputProps={{
                              endAdornment: (
                                <Typography sx={{ ml: 1, fontSize: '0.875rem' }}>
                                  {bundle.bundle_offers_type === 'fixed' ? 'ر.س' : '%'}
                                </Typography>
                              ),
                            }}
                            helperText={
                              bundle.bundle_offers_type === 'fixed'
                                ? 'مبلغ ثابت يخصم من السعر'
                                : 'نسبة مئوية من السعر'
                            }
                          />
                        </Grid>
                        <Grid size={{ xs: 12 }}>
                          <Stack
                            direction="row"
                            spacing={2}
                            justifyContent="space-between"
                            alignItems="center"
                          >
                            <FormControlLabel
                              control={
                                <Switch
                                  checked={bundle.bundle_offers_active}
                                  onChange={(e) => {
                                    const newBundles = [...formData.bundleOffers];
                                    newBundles[index].bundle_offers_active = e.target.checked;
                                    setFormData((prev) => ({ ...prev, bundleOffers: newBundles }));
                                  }}
                                />
                              }
                              label="الباقة النشطة"
                            />
                            <IconButton
                              color="error"
                              onClick={() => {
                                const newBundles = formData.bundleOffers.filter(
                                  (_, i) => i !== index,
                                );
                                setFormData((prev) => ({ ...prev, bundleOffers: newBundles }));
                              }}
                            >
                              <DeleteIcon />
                            </IconButton>
                          </Stack>
                        </Grid>
                      </Grid>
                    </Card>
                  ))}
                </Grid>
              </Grid>
            )}

            {/* Media & Files Tab */}
            {activeTab === 6 && (
              <Grid container spacing={3}>
                {/* Product Images Section */}
                <Grid size={{ xs: 12 }}>
                  <Card sx={{ p: 3 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 2,
                      }}
                    >
                      <Typography
                        variant="h6"
                        sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        <ImageIcon color="primary" />
                        صور المنتج
                      </Typography>
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<CloudUploadIcon />}
                        component="label"
                      >
                        إضافة صور
                        <input
                          hidden
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={(e) => handleGalleryImageUpload(e.target.files)}
                        />
                      </Button>
                    </Box>

                    {formData.images.length === 0 ? (
                      <Box
                        sx={{
                          textAlign: 'center',
                          py: 4,
                          border: 2,
                          borderStyle: 'dashed',
                          borderColor: 'divider',
                          borderRadius: 2,
                        }}
                      >
                        <ImageIcon sx={{ fontSize: 48, mb: 2, color: 'text.secondary' }} />
                        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                          لا توجد صور مضافة
                        </Typography>
                        <Stack direction="row" spacing={2} justifyContent="center">
                          <Button
                            variant="outlined"
                            startIcon={<AddIcon />}
                            onClick={() => {
                              setFormData((prev) => ({ ...prev, images: [''] }));
                            }}
                          >
                            إضافة رابط صورة أولي
                          </Button>
                          <Button
                            variant="contained"
                            startIcon={<CloudUploadIcon />}
                            component="label"
                          >
                            إضافة صور
                            <input
                              hidden
                              type="file"
                              multiple
                              accept="image/*"
                              onChange={(e) => handleGalleryImageUpload(e.target.files)}
                            />
                          </Button>
                        </Stack>
                      </Box>
                    ) : (
                      <Grid container spacing={2}>
                        {formData.images.map((imageUrl, index) => {
                          const isBase64 = imageUrl?.startsWith('data:');

                          if (isBase64) {
                            return (
                              <Grid
                                key={index}
                                size={{ xs: 6, sm: 4, md: 3 }}
                                sx={{ position: 'relative' }}
                              >
                                <Card
                                  variant="outlined"
                                  sx={{
                                    height: 200,
                                    borderRadius: 2,
                                    overflow: 'hidden',
                                    position: 'relative',
                                  }}
                                >
                                  <Box
                                    component="img"
                                    src={imageUrl}
                                    alt={`Uploaded ${index + 1}`}
                                    sx={{
                                      width: '100%',
                                      height: '100%',
                                      objectFit: 'cover',
                                    }}
                                  />
                                  <IconButton
                                    size="small"
                                    onClick={() => {
                                      const newImages = formData.images.filter(
                                        (_, i) => i !== index,
                                      );
                                      setFormData((prev) => ({ ...prev, images: newImages }));
                                    }}
                                    sx={{
                                      position: 'absolute',
                                      top: 8,
                                      right: 8,
                                      bgcolor: 'rgba(255, 255, 255, 0.9)',
                                      color: 'error.main',
                                      '&:hover': {
                                        bgcolor: 'rgba(255, 255, 255, 1)',
                                      },
                                    }}
                                  >
                                    <DeleteIcon fontSize="small" />
                                  </IconButton>
                                </Card>
                              </Grid>
                            );
                          }

                          return (
                            <Grid key={index} size={{ xs: 12 }}>
                              <Card variant="outlined" sx={{ p: 2 }}>
                                <Grid container spacing={2} alignItems="center">
                                  <Grid size={{ xs: 12, md: 4 }}>
                                    {imageUrl ? (
                                      <Box
                                        sx={{
                                          position: 'relative',
                                          width: '100%',
                                          height: 200,
                                          borderRadius: 2,
                                          overflow: 'hidden',
                                          border: '1px solid',
                                          borderColor: 'divider',
                                        }}
                                      >
                                        <Box
                                          component="img"
                                          src={imageUrl}
                                          alt={`صورة المنتج ${index + 1}`}
                                          sx={{
                                            width: '100%',
                                            height: '100%',
                                            objectFit: 'cover',
                                          }}
                                          onError={(e) => {
                                            e.target.src =
                                              'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect fill="%23ddd" width="200" height="200"/%3E%3Ctext fill="%23999" font-family="sans-serif" font-size="14" dy="10.5" font-weight="bold" x="50%25" y="50%25" text-anchor="middle"%3Eصورة غير صحيحة%3C/text%3E%3C/svg%3E';
                                          }}
                                        />
                                      </Box>
                                    ) : (
                                      <Box
                                        sx={{
                                          width: '100%',
                                          height: 200,
                                          borderRadius: 2,
                                          border: '1px dashed',
                                          borderColor: 'divider',
                                          display: 'flex',
                                          alignItems: 'center',
                                          justifyContent: 'center',
                                        }}
                                      >
                                        <Typography variant="body2" color="text.secondary">
                                          معاينة الصورة
                                        </Typography>
                                      </Box>
                                    )}
                                  </Grid>
                                  <Grid size={{ xs: 12, md: 8 }}>
                                    <TextField
                                      fullWidth
                                      label={`رابط الصورة ${index + 1}`}
                                      value={imageUrl}
                                      onChange={(e) => {
                                        const newImages = [...formData.images];
                                        newImages[index] = e.target.value;
                                        setFormData((prev) => ({ ...prev, images: newImages }));
                                      }}
                                      placeholder="https://example.com/image.jpg"
                                      helperText="أدخل رابط الصورة من الإنترنت"
                                    />
                                  </Grid>
                                  <Grid size={{ xs: 12, md: 1 }}>
                                    <IconButton
                                      color="error"
                                      onClick={() => {
                                        const newImages = formData.images.filter(
                                          (_, i) => i !== index,
                                        );
                                        setFormData((prev) => ({ ...prev, images: newImages }));
                                      }}
                                    >
                                      <DeleteIcon />
                                    </IconButton>
                                  </Grid>
                                </Grid>
                              </Card>
                            </Grid>
                          );
                        })}
                      </Grid>
                    )}
                  </Card>
                </Grid>

                {/* Product Videos Section */}
                <Grid size={{ xs: 12 }}>
                  <Card sx={{ p: 3 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 2,
                      }}
                    >
                      <Typography
                        variant="h6"
                        sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        <VideocamIcon color="primary" />
                        فيديوهات المنتج
                      </Typography>
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<AddIcon />}
                        onClick={() => {
                          const newVideos = [...formData.videos, ''];
                          setFormData((prev) => ({ ...prev, videos: newVideos }));
                        }}
                      >
                        إضافة رابط فيديو
                      </Button>
                    </Box>
                    <Alert severity="info" sx={{ mb: 3 }}>
                      <Typography variant="body2">
                        قم بإضافة روابط الفيديوهات من YouTube أو Vimeo. سيتم عرض الفيديو داخل الصفحة
                        تلقائياً.
                      </Typography>
                    </Alert>

                    {formData.videos.length === 0 ? (
                      <Box
                        sx={{
                          textAlign: 'center',
                          py: 4,
                          border: 2,
                          borderStyle: 'dashed',
                          borderColor: 'divider',
                          borderRadius: 2,
                        }}
                      >
                        <VideocamIcon sx={{ fontSize: 48, mb: 2, color: 'text.secondary' }} />
                        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                          لا توجد فيديوهات مضافة
                        </Typography>
                        <Button
                          variant="outlined"
                          startIcon={<AddIcon />}
                          onClick={() => {
                            setFormData((prev) => ({ ...prev, videos: [''] }));
                          }}
                        >
                          إضافة رابط فيديو أول
                        </Button>
                      </Box>
                    ) : (
                      <Stack spacing={3}>
                        {formData.videos.map((videoUrl, index) => {
                          // تحويل رابط YouTube/Vimeo إلى embed URL
                          const getEmbedUrl = (url) => {
                            if (!url) return null;
                            // YouTube
                            const youtubeRegex =
                              /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
                            const youtubeMatch = url.match(youtubeRegex);
                            if (youtubeMatch) {
                              return `https://www.youtube.com/embed/${youtubeMatch[1]}`;
                            }
                            // Vimeo
                            const vimeoRegex =
                              /(?:vimeo\.com\/)(?:channels\/|groups\/[^\/]*\/videos\/|album\/\d+\/video\/|video\/|)(\d+)(?:$|\/|\?)/;
                            const vimeoMatch = url.match(vimeoRegex);
                            if (vimeoMatch) {
                              return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
                            }
                            return null;
                          };

                          const embedUrl = getEmbedUrl(videoUrl);

                          return (
                            <Card key={index} variant="outlined" sx={{ p: 2 }}>
                              <Grid container spacing={2}>
                                <Grid size={{ xs: 12 }}>
                                  <TextField
                                    fullWidth
                                    label={`رابط الفيديو ${index + 1}`}
                                    value={videoUrl}
                                    onChange={(e) => {
                                      const newVideos = [...formData.videos];
                                      newVideos[index] = e.target.value;
                                      setFormData((prev) => ({ ...prev, videos: newVideos }));
                                    }}
                                    placeholder="https://www.youtube.com/watch?v=... أو https://vimeo.com/..."
                                    helperText="أدخل رابط فيديو من YouTube أو Vimeo"
                                  />
                                </Grid>
                                {embedUrl && (
                                  <Grid size={{ xs: 12 }}>
                                    <Box
                                      sx={{
                                        position: 'relative',
                                        width: '100%',
                                        paddingTop: '56.25%', // 16:9 aspect ratio
                                        borderRadius: 2,
                                        overflow: 'hidden',
                                        border: '1px solid',
                                        borderColor: 'divider',
                                        bgcolor: 'grey.900',
                                      }}
                                    >
                                      <Box
                                        component="iframe"
                                        src={embedUrl}
                                        sx={{
                                          position: 'absolute',
                                          top: 0,
                                          left: 0,
                                          width: '100%',
                                          height: '100%',
                                          border: 'none',
                                        }}
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                        allowFullScreen
                                      />
                                    </Box>
                                  </Grid>
                                )}
                                <Grid size={{ xs: 12 }}>
                                  <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                    <IconButton
                                      color="error"
                                      onClick={() => {
                                        const newVideos = formData.videos.filter(
                                          (_, i) => i !== index,
                                        );
                                        setFormData((prev) => ({ ...prev, videos: newVideos }));
                                      }}
                                    >
                                      <DeleteIcon />
                                    </IconButton>
                                  </Box>
                                </Grid>
                              </Grid>
                            </Card>
                          );
                        })}
                      </Stack>
                    )}
                  </Card>
                </Grid>
              </Grid>
            )}
          </Paper>
        </Grid>
      </Grid>

      {/* Action Buttons */}
      <Box
        sx={{
          mt: 3,
          display: 'flex',
          gap: 2,
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Box>
          <Typography variant="body2" color="text.secondary">
            آخر حفظ:{' '}
            {new Date().toLocaleString('en-US', {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 2 }}>
          <Button variant="outlined" startIcon={<CancelIcon />} onClick={handleCancel} size="large">
            إلغاء
          </Button>

          <Button
            variant="outlined"
            startIcon={<SaveIcon />}
            onClick={() => handleSave('saved as draft')}
            disabled={loading}
            size="large"
          >
            حفظ المسودة
          </Button>

          <Button
            variant="contained"
            startIcon={loading ? <CircularProgress size={20} /> : <SaveIcon />}
            onClick={() => handleSave('created')}
            disabled={loading}
            size="large"
          >
            {loading
              ? id
                ? 'جاري التعديل...'
                : 'جاري الحفظ...'
              : id
              ? 'تعديل المنتج'
              : 'حفظ المنتج'}
          </Button>
        </Box>
      </Box>

      {/* Department Manager Dialog */}
      <DepartmentManagerDialog
        open={openDepartmentDialog}
        onClose={handleDepartmentDialogClose}
        onDepartmentAdded={handleDepartmentAdded}
        mode={departmentDialogMode}
        parentDepartmentId={formData.mainCategory ? parseInt(formData.mainCategory) : null}
        storeType={formData.storeType || null}
      />

      {/* Brand Manager Dialog */}
      <BrandManagerDialog
        open={openBrandDialog}
        onClose={handleBrandDialogClose}
        onBrandAdded={handleBrandAdded}
      />

      {/* Store Type Manager Dialog */}
      <StoreTypeManagerDialog
        open={openStoreTypeDialog}
        onClose={() => {
          setOpenStoreTypeDialog(false);
        }}
        onStoreTypeAdded={handleStoreTypeAdded}
      />

      {/* Product Option Manager Dialog */}
      <ProductOptionManagerDialog
        open={openProductOptionDialog}
        onClose={() => setOpenProductOptionDialog(false)}
        onOptionAdded={handleProductOptionAdded}
      />

      {/* Specification Dialog */}
      <SpecificationDialog
        open={openSpecDialog}
        onClose={() => setOpenSpecDialog(false)}
        onSave={handleSpecAdded}
      />

      {/* Product Option Value Dialog */}
      {selectedOptionForValue && (
        <ProductOptionValueDialog
          open={openValueDialog}
          onClose={() => {
            setOpenValueDialog(false);
            setSelectedOptionForValue(null);
          }}
          optionId={selectedOptionForValue.optionId}
          onValueAdded={handleValueAdded}
        />
      )}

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
    </Box>
  );
};

export default ProductCreate;
