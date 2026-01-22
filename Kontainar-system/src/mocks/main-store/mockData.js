// Main Store Mock Data - Independent and isolated
// DO NOT import from other modules

import img1 from '../../assets/images/profile/user-1.jpg';
import img2 from '../../assets/images/profile/user-2.jpg';
import img3 from '../../assets/images/profile/user-3.jpg';
import img4 from '../../assets/images/profile/user-4.jpg';

// Dashboard statistics
export const dashboardStats = {
  substores: '47',
  customers: '8,942',
  products: '2,847',
  sales: '12,847', // Orders/Sales
  returns: '342', // Returns count
  payments: '2.8 مليون', // Revenue/Payments
  issues: '156', // Support tickets/Issues
};

// Top cards data for dashboard
export const topCardsData = [
  {
    icon: '/images/svgs/icon-user-male.svg',
    title: 'المتاجر الفرعية',
    digits: '47',
    bgcolor: 'success',
  },
  {
    icon: '/images/svgs/icon-account.svg',
    title: 'العملاء',
    digits: '8,942',
    bgcolor: 'info',
  },
  {
    icon: '/images/svgs/icon-briefcase.svg',
    title: 'المنتجات',
    digits: '2,847',
    bgcolor: 'warning',
  },
  {
    icon: '/images/svgs/icon-dd-cart.svg',
    title: 'الطلبات',
    digits: '12,847',
    bgcolor: 'error',
  },
  {
    icon: '/images/svgs/icon-dd-message-box.svg',
    title: 'الإيرادات',
    digits: '2.8 مليون',
    bgcolor: 'primary',
  },
  {
    icon: '/images/svgs/icon-user-male.svg',
    title: 'المرتجعات',
    digits: '342',
    bgcolor: 'error',
  },
];

// Product publishing data
export const publishingData = [
  {
    id: 1,
    name: 'آيفون 15 برو ماكس 256 جيجابايت',
    sku: 'IP15PM-256',
    status: 'منشور',
    lastModified: '2024-01-15',
    author: 'مدير',
    priority: 'عالي',
    views: 1250,
    clicks: 89,
    price: 1299.99,
    stock: 45,
    stores: [
      {
        name: 'المتجر الرئيسي',
        status: 'منشور',
        lastSync: '2024-01-15 10:30',
        syncStatus: 'نجاح',
      },
      {
        name: 'متجر الإلكترونيات',
        status: 'منشور',
        lastSync: '2024-01-15 10:32',
        syncStatus: 'نجاح',
      },
      {
        name: 'متجر الموبايل',
        status: 'مسودة',
        lastSync: '2024-01-14 15:20',
        syncStatus: 'قيد الانتظار',
      },
      {
        name: 'المتجر المميز',
        status: 'منشور',
        lastSync: '2024-01-15 10:35',
        syncStatus: 'نجاح',
      },
    ],
    featured: true,
    position: 1,
    description: 'أحدث ايفون مع نظام كاميرا متقدم',
    tags: ['هاتف ذكي', 'آبل', 'مميز'],
    totalStores: 4,
    publishedStores: 3,
    pendingStores: 1,
  },
  {
    id: 2,
    name: 'ماكبوك إير M3 13 بوصة',
    sku: 'MBA-M3-13',
    status: 'مسودة',
    lastModified: '2024-01-14',
    author: 'مصمم',
    priority: 'عالي',
    views: 890,
    clicks: 67,
    price: 1199.99,
    stock: 12,
    stores: [
      {
        name: 'المتجر الرئيسي',
        status: 'مسودة',
        lastSync: '2024-01-14 14:20',
        syncStatus: 'قيد الانتظار',
      },
      {
        name: 'متجر الإلكترونيات',
        status: 'مسودة',
        lastSync: '2024-01-14 14:22',
        syncStatus: 'قيد الانتظار',
      },
      {
        name: 'متجر اللابتوب',
        status: 'مسودة',
        lastSync: '2024-01-14 14:25',
        syncStatus: 'قيد الانتظار',
      },
    ],
    featured: false,
    position: 2,
    description: 'لابتوب رفيع جداً مع معالج M3',
    tags: ['لابتوب', 'آبل', 'ماكبوك'],
    totalStores: 3,
    publishedStores: 0,
    pendingStores: 3,
  },
  {
    id: 3,
    name: 'سامسونج جالاكسي S24 256 جيجابايت',
    sku: 'SGS24-256',
    status: 'منشور',
    lastModified: '2024-01-13',
    author: 'مدير',
    priority: 'متوسط',
    views: 650,
    clicks: 23,
    price: 899.99,
    stock: 25,
    stores: [
      {
        name: 'المتجر الرئيسي',
        status: 'منشور',
        lastSync: '2024-01-13 09:15',
        syncStatus: 'نجاح',
      },
      {
        name: 'متجر الإلكترونيات',
        status: 'منشور',
        lastSync: '2024-01-13 09:18',
        syncStatus: 'نجاح',
      },
      {
        name: 'متجر الموبايل',
        status: 'منشور',
        lastSync: '2024-01-13 09:20',
        syncStatus: 'نجاح',
      },
      {
        name: 'متجر أندرويد',
        status: 'منشور',
        lastSync: '2024-01-13 09:22',
        syncStatus: 'نجاح',
      },
    ],
    featured: true,
    position: 3,
    description: 'هاتف سامسونج الرائد مع ميزات الذكاء الاصطناعي',
    tags: ['هاتف ذكي', 'سامسونج', 'أندرويد'],
    totalStores: 4,
    publishedStores: 4,
    pendingStores: 0,
  },
  {
    id: 4,
    name: 'ديل XPS 15 لابتوب',
    sku: 'DXP15-512',
    status: 'مجدول',
    lastModified: '2024-01-12',
    author: 'مصمم',
    priority: 'متوسط',
    views: 0,
    clicks: 0,
    price: 1499.99,
    stock: 8,
    stores: [
      {
        name: 'المتجر الرئيسي',
        status: 'مجدول',
        lastSync: '2024-01-12 16:30',
        syncStatus: 'مجدول',
      },
      {
        name: 'متجر الإلكترونيات',
        status: 'مجدول',
        lastSync: '2024-01-12 16:32',
        syncStatus: 'مجدول',
      },
      {
        name: 'متجر اللابتوب',
        status: 'مجدول',
        lastSync: '2024-01-12 16:35',
        syncStatus: 'مجدول',
      },
    ],
    featured: false,
    position: 4,
    description: 'لابتوب عالي الأداء للمحترفين',
    tags: ['لابتوب', 'ديل', 'احترافي'],
    totalStores: 3,
    publishedStores: 0,
    pendingStores: 0,
    scheduledStores: 3,
  },
  {
    id: 5,
    name: 'سوني WH-1000XM5 سماعات',
    sku: 'SNY-WH1000XM5',
    status: 'منشور',
    lastModified: '2024-01-11',
    author: 'مدير',
    priority: 'منخفض',
    views: 420,
    clicks: 15,
    price: 399.99,
    stock: 30,
    stores: [
      {
        name: 'المتجر الرئيسي',
        status: 'منشور',
        lastSync: '2024-01-11 11:45',
        syncStatus: 'نجاح',
      },
      {
        name: 'متجر الإلكترونيات',
        status: 'منشور',
        lastSync: '2024-01-11 11:47',
        syncStatus: 'نجاح',
      },
      {
        name: 'متجر الصوتيات',
        status: 'منشور',
        lastSync: '2024-01-11 11:50',
        syncStatus: 'نجاح',
      },
    ],
    featured: false,
    position: 5,
    description: 'سماعات مميزة لإلغاء الضوضاء',
    tags: ['سماعات', 'سوني', 'صوتيات'],
    totalStores: 3,
    publishedStores: 3,
    pendingStores: 0,
  },
];

// Substores data for Main Store management
export const substoresData = [
  {
    id: 1,
    name: 'متجر الرياض الرئيسي',
    code: 'STR001',
    type: 'تجاري',
    status: 'نشط',
    region: 'الرياض',
    city: 'الرياض',
    address: 'شارع الملك فهد، حي النخيل',
    phone: '+966112345678',
    email: 'riyadh@company.com',
    manager: 'أحمد محمد علي',
    managerPhone: '+966501234567',
    managerEmail: 'ahmed@company.com',
    openingDate: '2022-01-15',
    lastActivity: '2024-01-15',
    totalSales: 2500000,
    monthlyTarget: 300000,
    achievementRate: 83.3,
    totalProducts: 1250,
    activeProducts: 1100,
    totalOrders: 450,
    pendingOrders: 25,
    completedOrders: 400,
    totalCustomers: 1200,
    newCustomers: 150,
    rating: 4.5,
    reviews: 89,
    staff: [
      { name: 'أحمد محمد علي', role: 'مدير المتجر', status: 'نشط' },
      { name: 'فاطمة أحمد', role: 'مندوب مبيعات', status: 'نشط' },
      { name: 'خالد عبدالله', role: 'محاسب', status: 'نشط' },
    ],
    features: ['توصيل مجاني', 'خدمة العملاء 24/7', 'ضمان الجودة'],
    notes: 'متجر رئيسي في قلب الرياض مع خدمة ممتازة',
    createdBy: 'مدير العمليات',
    createdDate: '2022-01-15',
    lastModified: '2024-01-15',
  },
  {
    id: 2,
    name: 'متجر جدة التجاري',
    code: 'STR002',
    type: 'تجاري كبير',
    status: 'نشط',
    region: 'مكة المكرمة',
    city: 'جدة',
    address: 'شارع التحلية، حي الروضة',
    phone: '+966126543210',
    email: 'jeddah@company.com',
    manager: 'سارة أحمد السعيد',
    managerPhone: '+966501234568',
    managerEmail: 'sara@company.com',
    openingDate: '2022-03-01',
    lastActivity: '2024-01-14',
    totalSales: 1800000,
    monthlyTarget: 200000,
    achievementRate: 90,
    totalProducts: 980,
    activeProducts: 920,
    totalOrders: 320,
    pendingOrders: 15,
    completedOrders: 290,
    totalCustomers: 850,
    newCustomers: 120,
    rating: 4.3,
    reviews: 67,
    staff: [
      { name: 'سارة أحمد السعيد', role: 'مدير المتجر', status: 'نشط' },
      { name: 'محمد عبدالرحمن', role: 'مندوب مبيعات', status: 'نشط' },
      { name: 'نورا محمد', role: 'محاسب', status: 'نشط' },
    ],
    features: ['توصيل سريع', 'خدمة العملاء', 'عروض خاصة'],
    notes: 'متجر تجاري في جدة مع تركيز على العملاء التجاريين',
    createdBy: 'مدير العمليات',
    createdDate: '2022-03-01',
    lastModified: '2024-01-14',
  },
  {
    id: 3,
    name: 'متجر الدمام الصناعي',
    code: 'STR003',
    type: 'صناعي',
    status: 'active',
    region: 'الشرقية',
    city: 'الدمام',
    address: 'المنطقة الصناعية الثانية',
    phone: '+966133456789',
    email: 'dammam@company.com',
    manager: 'خالد عبدالله المطيري',
    managerPhone: '+966501234569',
    managerEmail: 'khalid@company.com',
    openingDate: '2022-06-15',
    lastActivity: '2024-01-13',
    totalSales: 3200000,
    monthlyTarget: 350000,
    achievementRate: 91.4,
    totalProducts: 1450,
    activeProducts: 1380,
    totalOrders: 680,
    pendingOrders: 42,
    completedOrders: 620,
    totalCustomers: 1850,
    newCustomers: 220,
    rating: 4.7,
    reviews: 125,
    staff: [
      { name: 'خالد عبدالله المطيري', role: 'مدير المتجر', status: 'نشط' },
      { name: 'عبدالعزيز سعد', role: 'مندوب مبيعات', status: 'نشط' },
      { name: 'محمد علي', role: 'محاسب', status: 'نشط' },
    ],
    features: ['توصيل مجاني', 'خدمة العملاء', 'ضمان الجودة', 'دعم فني'],
    notes: 'متجر صناعي متخصص في المواد الصناعية',
    createdBy: 'مدير العمليات',
    createdDate: '2022-06-15',
    lastModified: '2024-01-13',
  },
];

// Orders data
export const ordersData = [
  {
    id: 'ORD-2024-001',
    customer: 'أحمد محمد',
    date: '2024-01-15',
    status: 'قيد التوصيل',
    total: 1299.99,
    items: 2,
  },
  {
    id: 'ORD-2024-002',
    customer: 'فاطمة علي',
    date: '2024-01-14',
    status: 'مكتمل',
    total: 899.99,
    items: 1,
  },
  {
    id: 'ORD-2024-003',
    customer: 'خالد سعيد',
    date: '2024-01-13',
    status: 'قيد المعالجة',
    total: 2399.98,
    items: 3,
  },
];

// Customers data
export const customersData = [
  {
    id: 1,
    name: 'أحمد محمد علي',
    email: 'ahmed@example.com',
    phone: '+966501234567',
    orders: 45,
    totalSpent: 12500,
    status: 'نشط',
  },
  {
    id: 2,
    name: 'فاطمة أحمد السعيد',
    email: 'fatima@example.com',
    phone: '+966501234568',
    orders: 32,
    totalSpent: 8900,
    status: 'نشط',
  },
  {
    id: 3,
    name: 'خالد عبدالله',
    email: 'khalid@example.com',
    phone: '+966501234569',
    orders: 28,
    totalSpent: 6700,
    status: 'نشط',
  },
];

// Revenue chart data for RevenueUpdates component
export const revenueChartData = {
  categories: ['16/08', '17/08', '18/08', '19/08', '20/08', '21/08', '22/08'],
  series: [
    {
      name: 'إيرادات المتجر',
      data: [2.1, 3.2, 2.8, 4.1, 2.3, 1.8],
    },
    {
      name: 'رسوم المنصة',
      data: [-1.2, -0.8, -1.5, -1.1, -0.6, -0.9],
    },
  ],
  totalRevenue: '$2,847,500',
  storeRevenue: '$2,120,000',
  platformFees: '$727,500',
};

// Customers chart data for Customers component
export const customersChartData = {
  series: [30, 25, 35, 20, 30, 40],
  total: '8,942',
};

// Selling products/stores data for SellingProducts component
export const sellingProductsData = [
  {
    product: 'متجر الإلكترونيات',
    price: '452,300',
    percent: 55,
    color: 'primary',
  },
  {
    product: 'متجر الموضة',
    price: '321,500',
    percent: 20,
    color: 'secondary',
  },
];

// Weekly stats data for WeeklyStats component
export const weeklyStatsData = {
  chartData: [5, 15, 5, 10, 5],
  stats: [
    {
      title: 'أفضل متجر',
      subtitle: 'متجر الإلكترونيات',
      percent: '68',
      color: '#4CAF50',
      lightcolor: '#C8E6C9',
    },
    {
      title: 'أفضل فئة',
      subtitle: 'إلكترونيات',
      percent: '45',
      color: '#FF9800',
      lightcolor: '#FFE0B2',
    },
    {
      title: 'أكثر طلبات',
      subtitle: 'موضة',
      percent: '14',
      color: '#F44336',
      lightcolor: '#FFCDD2',
    },
  ],
};

// Monthly earnings data for MonthlyEarnings component
export const monthlyEarningsData = {
  chartData: [25, 66, 20, 40, 12, 58, 20],
  total: '$284,750',
  percentage: '+12.5%',
};

// Yearly breakup data for YearlyBreakup component
export const yearlyBreakupData = {
  series: [38, 40, 25],
  total: '$2,847,500',
  percentage: '+18.2%',
  years: ['2025', '2024'],
};

// Product details mock data for shop
export const productDetailsMock = {
  1: {
    id: 1,
    name: {
      ar: 'آيفون 15 برو ماكس 256 جيجابايت تيتانيوم',
      en: 'iPhone 15 Pro Max 256GB Titanium'
    },
    price: '4999',
    compare_price: '5499',
    description: {
      ar: 'أحدث إصدار من آيفون مع كاميرا احترافية ومعالج A17 Pro. يأتي مع شاشة Super Retina XDR ونظام كاميرا ثلاثي متطور.',
      en: 'Latest iPhone with professional camera and A17 Pro chip. Features Super Retina XDR display and advanced triple camera system.'
    },
    images: [
      '/images/products/iphone-15-pro-max-1.jpg',
      '/images/products/iphone-15-pro-max-2.jpg',
      '/images/products/iphone-15-pro-max-3.jpg',
      '/images/products/iphone-15-pro-max-4.jpg'
    ],
    main_image: '/images/products/iphone-15-pro-max-1.jpg',
    rating: '4.8',
    reviews_count: 127,
    stock_quantity: 25,
    featured: true,
    main_category: {
      id: 1,
      name: { ar: 'الهواتف الذكية', en: 'Smartphones' }
    },
    options: [
      {
        id: 'color_opt',
        code: 'COLOR',
        nameAr: 'اللون',
        nameEn: 'Color',
        type: 'color',
        required: true,
        multiSelect: false,
        values: [
          {
            id: 'natural_titanium',
            valueAr: 'تيتانيوم طبيعي',
            valueEn: 'Natural Titanium',
            code: 'NATURAL_TITANIUM',
            quantity: 25,
            priceModifier: 0,
            barcode: 'IPH15PM-NT-256'
          },
          {
            id: 'blue_titanium',
            valueAr: 'تيتانيوم أزرق',
            valueEn: 'Blue Titanium',
            code: 'BLUE_TITANIUM',
            quantity: 18,
            priceModifier: 100,
            barcode: 'IPH15PM-BT-256'
          },
          {
            id: 'white_titanium',
            valueAr: 'تيتانيوم أبيض',
            valueEn: 'White Titanium',
            code: 'WHITE_TITANIUM',
            quantity: 12,
            priceModifier: 100,
            barcode: 'IPH15PM-WT-256'
          },
          {
            id: 'black_titanium',
            valueAr: 'تيتانيوم أسود',
            valueEn: 'Black Titanium',
            code: 'BLACK_TITANIUM',
            quantity: 8,
            priceModifier: 100,
            barcode: 'IPH15PM-BKT-256'
          }
        ]
      },
      {
        id: 'storage_opt',
        code: 'STORAGE',
        nameAr: 'التخزين',
        nameEn: 'Storage',
        type: 'select',
        required: true,
        multiSelect: false,
        values: [
          {
            id: '128gb',
            valueAr: '128 جيجابايت',
            valueEn: '128GB',
            code: '128GB',
            quantity: 45,
            priceModifier: -500,
            barcode: 'IPH15PM-128'
          },
          {
            id: '256gb',
            valueAr: '256 جيجابايت',
            valueEn: '256GB',
            code: '256GB',
            quantity: 25,
            priceModifier: 0,
            barcode: 'IPH15PM-256'
          },
          {
            id: '512gb',
            valueAr: '512 جيجابايت',
            valueEn: '512GB',
            code: '512GB',
            quantity: 15,
            priceModifier: 800,
            barcode: 'IPH15PM-512'
          },
          {
            id: '1tb',
            valueAr: '1 تيرابايت',
            valueEn: '1TB',
            code: '1TB',
            quantity: 5,
            priceModifier: 1500,
            barcode: 'IPH15PM-1TB'
          }
        ]
      }
    ]
  },
  2: {
    id: 2,
    name: {
      ar: 'ماك بوك برو 16 إنش M3 ماكس',
      en: 'MacBook Pro 16-inch M3 Max'
    },
    price: '8999',
    compare_price: '9999',
    description: {
      ar: 'حاسوب محمول احترافي مع معالج M3 Max وذاكرة موحدة 36 جيجابايت. مثالي للمطورين والمصممين والمحترفين.',
      en: 'Professional laptop with M3 Max chip and 36GB unified memory. Perfect for developers, designers, and professionals.'
    },
    images: [
      '/images/products/macbook-pro-16-1.jpg',
      '/images/products/macbook-pro-16-2.jpg',
      '/images/products/macbook-pro-16-3.jpg'
    ],
    main_image: '/images/products/macbook-pro-16-1.jpg',
    rating: '4.9',
    reviews_count: 89,
    stock_quantity: 12,
    featured: true,
    main_category: {
      id: 2,
      name: { ar: 'الحواسيب المحمولة', en: 'Laptops' }
    },
    options: [
      {
        id: 'storage_opt',
        code: 'STORAGE',
        nameAr: 'التخزين',
        nameEn: 'Storage',
        type: 'select',
        required: true,
        multiSelect: false,
        values: [
          {
            id: '512gb',
            valueAr: '512 جيجابايت SSD',
            valueEn: '512GB SSD',
            code: '512GB_SSD',
            quantity: 8,
            priceModifier: 0,
            barcode: 'MBP16-M3-512'
          },
          {
            id: '1tb',
            valueAr: '1 تيرابايت SSD',
            valueEn: '1TB SSD',
            code: '1TB_SSD',
            quantity: 4,
            priceModifier: 500,
            barcode: 'MBP16-M3-1TB'
          }
        ]
      }
    ]
  },
  3: {
    id: 3,
    name: {
      ar: 'سامسونج جالاكسي S24 Ultra',
      en: 'Samsung Galaxy S24 Ultra'
    },
    price: '4299',
    compare_price: '4799',
    description: {
      ar: 'هاتف سامسونج الرائد مع شاشة Dynamic AMOLED 2X وكاميرا 200 ميجابيكسل. يدعم القلم S Pen ويأتي مع معالج Snapdragon 8 Gen 3.',
      en: 'Samsung flagship phone with Dynamic AMOLED 2X display and 200MP camera. Supports S Pen and comes with Snapdragon 8 Gen 3 processor.'
    },
    images: [
      '/images/products/galaxy-s24-ultra-1.jpg',
      '/images/products/galaxy-s24-ultra-2.jpg',
      '/images/products/galaxy-s24-ultra-3.jpg'
    ],
    main_image: '/images/products/galaxy-s24-ultra-1.jpg',
    rating: '4.7',
    reviews_count: 156,
    stock_quantity: 30,
    featured: false,
    main_category: {
      id: 1,
      name: { ar: 'الهواتف الذكية', en: 'Smartphones' }
    },
    options: [
      {
        id: 'color_opt',
        code: 'COLOR',
        nameAr: 'اللون',
        nameEn: 'Color',
        type: 'color',
        required: true,
        multiSelect: false,
        values: [
          {
            id: 'titanium_black',
            valueAr: 'تيتانيوم أسود',
            valueEn: 'Titanium Black',
            code: 'TITANIUM_BLACK',
            quantity: 15,
            priceModifier: 0,
            barcode: 'SGS24U-TB'
          },
          {
            id: 'titanium_gray',
            valueAr: 'تيتانيوم رمادي',
            valueEn: 'Titanium Gray',
            code: 'TITANIUM_GRAY',
            quantity: 10,
            priceModifier: 0,
            barcode: 'SGS24U-TG'
          },
          {
            id: 'titanium_violet',
            valueAr: 'تيتانيوم بنفسجي',
            valueEn: 'Titanium Violet',
            code: 'TITANIUM_VIOLET',
            quantity: 5,
            priceModifier: 100,
            barcode: 'SGS24U-TV'
          }
        ]
      }
    ]
  }
};

// Top performers data for TopPerformers component
export const topPerformersData = [
  {
    id: '1',
    imgsrc: img1,
    name: 'متجر الإلكترونيات',
    post: 'متجر إلكترونيات',
    pname: 'هواتف ذكية وأجهزة',
    status: 'عالي',
    budget: '45.2',
  },
  {
    id: '2',
    imgsrc: img2,
    name: 'متجر الموضة',
    post: 'أزياء وملابس',
    pname: 'أزياء نسائية',
    status: 'متوسط',
    budget: '32.1',
  },
  {
    id: '3',
    imgsrc: img3,
    name: 'متجر المنزل والحديقة',
    post: 'منزل وحديقة',
    pname: 'أدوات الحدائق',
    status: 'منخفض',
    budget: '28.9',
  },
  {
    id: '4',
    imgsrc: img4,
    name: 'منطقة الرياضة',
    post: 'رياضة ولياقة',
    pname: 'معدات لياقة',
    status: 'متوسط',
    budget: '21.7',
  },
];

// =====================
// Payments & Returns (Main Store)
// =====================

export const paymentsData = [
  {
    id: 'PAY-2024-001',
    date: '2024-01-15',
    method: 'بطاقة ائتمانية',
    status: 'مكتمل',
    amount: 1299.99,
    orderId: 'ORD-2024-001',
    customer: 'أحمد محمد',
  },
  {
    id: 'PAY-2024-002',
    date: '2024-01-14',
    method: 'تحويل بنكي',
    status: 'معلق',
    amount: 899.99,
    orderId: 'ORD-2024-002',
    customer: 'فاطمة علي',
  },
  {
    id: 'PAY-2024-003',
    date: '2024-01-13',
    method: 'نقدي',
    status: 'فشل',
    amount: 2399.98,
    orderId: 'ORD-2024-003',
    customer: 'خالد سعيد',
  },
];

export const returnsListData = [
  {
    id: 'RET-2024-001',
    orderId: 'ORD-2024-002',
    product: 'سامسونج جالاكسي S24',
    reason: 'عيب في المنتج',
    status: 'قيد المعالجة',
    date: '2024-01-14',
    amount: 899.99,
  },
  {
    id: 'RET-2024-002',
    orderId: 'ORD-2024-001',
    product: 'آيفون 15 برو ماكس',
    reason: 'ليس كما هو موصوف',
    status: 'معتمد',
    date: '2024-01-15',
    amount: 1299.99,
  },
];

export const returnsDamagedData = [
  {
    id: 'DMG-2024-001',
    product: 'سوني WH-1000XM5',
    quantity: 2,
    reportedBy: 'متجر الإلكترونيات',
    date: '2024-01-12',
    status: 'قيد المراجعة',
  },
  {
    id: 'DMG-2024-002',
    product: 'ديل XPS 15',
    quantity: 1,
    reportedBy: 'متجر اللابتوب',
    date: '2024-01-13',
    status: 'مرفوض',
  },
];

export const supportTicketsData = [
  {
    id: 'TCK-1001',
    title: 'مشكلة في إعادة الطلب',
    status: 'مفتوح',
    priority: 'عالي',
    createdAt: '2024-01-12',
    requester: 'فريق الدعم',
  },
  {
    id: 'TCK-1002',
    title: 'تأخير بوابة الدفع',
    status: 'قيد المعالجة',
    priority: 'متوسط',
    createdAt: '2024-01-13',
    requester: 'المالية',
  },
];
