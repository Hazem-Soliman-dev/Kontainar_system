// Sub Stores Mock Data - Independent and isolated
// DO NOT import from other modules

import img1 from '../../assets/images/profile/user-1.jpg';
import img2 from '../../assets/images/profile/user-2.jpg';
import img3 from '../../assets/images/profile/user-3.jpg';
import img4 from '../../assets/images/profile/user-4.jpg';

// Dashboard statistics
export const dashboardStats = {
  customers: '1,247',
  products: '284',
  orders: '847',
  sales: '156K',
  returns: '12',
  issues: '8',
};

// Top cards data for dashboard
export const topCardsData = [
  {
    icon: '/images/svgs/icon-account.svg',
    title: 'عملائي',
    digits: '1,247',
    bgcolor: 'info',
  },
  {
    icon: '/images/svgs/icon-briefcase.svg',
    title: 'منتجاتي',
    digits: '284',
    bgcolor: 'warning',
  },
  {
    icon: '/images/svgs/icon-dd-cart.svg',
    title: 'طلباتي',
    digits: '847',
    bgcolor: 'error',
  },
  {
    icon: '/images/svgs/icon-dd-message-box.svg',
    title: 'مبيعاتي',
    digits: '156K',
    bgcolor: 'primary',
  },
  {
    icon: '/images/svgs/icon-user-male.svg',
    title: 'المرتجعات',
    digits: '12',
    bgcolor: 'warning',
  },
  {
    icon: '/images/svgs/icon-tasks.svg',
    title: 'القضايا',
    digits: '8',
    bgcolor: 'secondary',
  },
];

// Products data for sub-store
export const productsData = [
  {
    id: 1,
    name: 'آيفون 15 برو ماكس 256 جيجابايت',
    sku: 'IP15PM-256',
    status: 'متوفر',
    price: 1299.99,
    stock: 15,
    category: 'هواتف ذكية',
    brand: 'آبل',
    sales: 45,
    revenue: 58499.55,
  },
  {
    id: 2,
    name: 'سامسونج جالاكسي S24',
    sku: 'SGS24-256',
    status: 'متوفر',
    price: 899.99,
    stock: 8,
    category: 'هواتف ذكية',
    brand: 'سامسونج',
    sales: 32,
    revenue: 28799.68,
  },
  {
    id: 3,
    name: 'لابتوب ديل XPS 15',
    sku: 'DXP15-512',
    status: 'متوفر',
    price: 1499.99,
    stock: 5,
    category: 'لابتوب',
    brand: 'ديل',
    sales: 12,
    revenue: 17999.88,
  },
  {
    id: 4,
    name: 'سماعات سوني WH-1000XM5',
    sku: 'SNY-WH1000XM5',
    status: 'متوفر',
    price: 399.99,
    stock: 20,
    category: 'سماعات',
    brand: 'سوني',
    sales: 28,
    revenue: 11199.72,
  },
];

// Orders data
export const ordersData = [
  {
    id: 'ORD-SUB-2024-001',
    customer: 'محمد أحمد',
    date: '2024-01-15',
    status: 'قيد التوصيل',
    total: 1299.99,
    items: 1,
    paymentStatus: 'مدفوع',
  },
  {
    id: 'ORD-SUB-2024-002',
    customer: 'سارة علي',
    date: '2024-01-14',
    status: 'مكتمل',
    total: 899.99,
    items: 1,
    paymentStatus: 'مدفوع',
  },
  {
    id: 'ORD-SUB-2024-003',
    customer: 'خالد عبدالله',
    date: '2024-01-13',
    status: 'قيد المعالجة',
    total: 1499.99,
    items: 1,
    paymentStatus: 'معلق',
  },
  {
    id: 'ORD-SUB-2024-004',
    customer: 'نورا محمد',
    date: '2024-01-12',
    status: 'ملغى',
    total: 399.99,
    items: 1,
    paymentStatus: 'مسترد',
  },
];

// Customers data
export const customersData = [
  {
    id: 1,
    name: 'محمد أحمد علي',
    email: 'mohammed@example.com',
    phone: '+966501234570',
    orders: 12,
    totalSpent: 3500,
    status: 'نشط',
    lastOrder: '2024-01-15',
  },
  {
    id: 2,
    name: 'سارة علي السعيد',
    email: 'sara@example.com',
    phone: '+966501234571',
    orders: 8,
    totalSpent: 2200,
    status: 'نشط',
    lastOrder: '2024-01-14',
  },
  {
    id: 3,
    name: 'خالد عبدالله المطيري',
    email: 'khalid@example.com',
    phone: '+966501234572',
    orders: 15,
    totalSpent: 4500,
    status: 'نشط',
    lastOrder: '2024-01-13',
  },
];

// Returns data
export const returnsData = [
  {
    id: 'RET-2024-001',
    orderId: 'ORD-SUB-2024-001',
    product: 'آيفون 15 برو ماكس',
    reason: 'عيب في المنتج',
    status: 'قيد المراجعة',
    date: '2024-01-14',
    amount: 1299.99,
  },
  {
    id: 'RET-2024-002',
    orderId: 'ORD-SUB-2024-003',
    product: 'لابتوب ديل XPS 15',
    reason: 'غير مناسب',
    status: 'معتمد',
    date: '2024-01-12',
    amount: 1499.99,
  },
];

// Issues data
export const issuesData = [
  {
    id: 'ISS-2024-001',
    title: 'مشكلة في شحن الطلب ORD-SUB-2024-003',
    status: 'مفتوح',
    priority: 'عالي',
    date: '2024-01-15',
    description: 'العميل لم يستلم الطلب بعد',
  },
  {
    id: 'ISS-2024-002',
    title: 'استفسار عن منتج غير متوفر',
    status: 'قيد المعالجة',
    priority: 'متوسط',
    date: '2024-01-14',
    description: 'العميل يريد منتج غير موجود في المخزون',
  },
];

// Revenue chart data for RevenueUpdates component
export const revenueChartData = {
  categories: ['16/08', '17/08', '18/08', '19/08', '20/08', '21/08', '22/08'],
  series: [
    {
      name: 'Store Revenue',
      data: [1.5, 2.2, 1.8, 2.5, 1.6, 1.2],
    },
    {
      name: 'Platform Fees',
      data: [-0.8, -0.5, -1.0, -0.7, -0.4, -0.6],
    },
  ],
  totalRevenue: '$156,000',
  storeRevenue: '$124,800',
  platformFees: '$31,200',
};

// Customers chart data for Customers component
export const customersChartData = {
  series: [25, 20, 30, 15, 25, 35],
  total: '1,247',
};

// Selling products/stores data for SellingProducts component
export const sellingProductsData = [
  {
    product: 'هواتف ذكية',
    price: '58,500',
    percent: 65,
    color: 'primary',
  },
  {
    product: 'لابتوب',
    price: '35,800',
    percent: 30,
    color: 'secondary',
  },
];

// Weekly stats data for WeeklyStats component
export const weeklyStatsData = {
  chartData: [4, 12, 4, 8, 4],
  stats: [
    {
      title: 'أفضل منتج',
      subtitle: 'آيفون 15 برو',
      percent: '68',
      color: '#4CAF50',
      lightcolor: '#C8E6C9',
    },
    {
      title: 'أفضل فئة',
      subtitle: 'هواتف ذكية',
      percent: '45',
      color: '#FF9800',
      lightcolor: '#FFE0B2',
    },
    {
      title: 'أكثر مبيعات',
      subtitle: 'إلكترونيات',
      percent: '14',
      color: '#F44336',
      lightcolor: '#FFCDD2',
    },
  ],
};

// Monthly earnings data for MonthlyEarnings component
export const monthlyEarningsData = {
  chartData: [20, 55, 18, 35, 10, 48, 18],
  total: '$125,600',
  percentage: '+15.3%',
};

// Yearly breakup data for YearlyBreakup component
export const yearlyBreakupData = {
  series: [35, 38, 27],
  total: '$156,000',
  percentage: '+12.8%',
  years: ['2025', '2024'],
};

// Top performers data for TopPerformers component
export const topPerformersData = [
  {
    id: '1',
    imgsrc: img1,
    name: 'هواتف ذكية',
    post: 'إلكترونيات',
    pname: 'آيفون وسامسونج',
    status: 'High',
    budget: '58.5',
  },
  {
    id: '2',
    imgsrc: img2,
    name: 'لابتوب',
    post: 'كمبيوتر',
    pname: 'ديل و HP',
    status: 'Medium',
    budget: '35.8',
  },
  {
    id: '3',
    imgsrc: img3,
    name: 'سماعات',
    post: 'صوتيات',
    pname: 'سوني وبوز',
    status: 'Low',
    budget: '28.2',
  },
  {
    id: '4',
    imgsrc: img4,
    name: 'إكسسوارات',
    post: 'إلكترونيات',
    pname: 'شواحن وكابلات',
    status: 'Medium',
    budget: '18.5',
  },
];

// Payments & Returns (Sub-Store)
export const paymentsData = [
  { id: 'PAY-SUB-001', date: '2024-01-15', method: 'Credit Card', status: 'Completed', amount: 299.99, orderId: 'ORD-SUB-2024-001', customer: 'محمد أحمد' },
  { id: 'PAY-SUB-002', date: '2024-01-14', method: 'Cash', status: 'Pending', amount: 149.99, orderId: 'ORD-SUB-2024-003', customer: 'خالد عبدالله' },
  { id: 'PAY-SUB-003', date: '2024-01-13', method: 'Bank Transfer', status: 'Failed', amount: 89.99, orderId: 'ORD-SUB-2024-004', customer: 'نورا محمد' },
];

export const returnsListData = [
  { id: 'RET-SUB-001', orderId: 'ORD-SUB-2024-002', product: 'سامسونج جالاكسي S24', reason: 'غير مناسب', status: 'Processing', date: '2024-01-14', amount: 899.99 },
  { id: 'RET-SUB-002', orderId: 'ORD-SUB-2024-001', product: 'آيفون 15 برو ماكس', reason: 'عيب في المنتج', status: 'Approved', date: '2024-01-15', amount: 1299.99 },
];

export const returnsDamagedData = [
  { id: 'DMG-SUB-001', product: 'سماعات سوني WH-1000XM5', quantity: 1, reportedBy: 'فرع المبيعات', date: '2024-01-12', status: 'Awaiting Inspection' },
  { id: 'DMG-SUB-002', product: 'لوحة شحن لاسلكية', quantity: 3, reportedBy: 'المخزن', date: '2024-01-13', status: 'Rejected' },
];

