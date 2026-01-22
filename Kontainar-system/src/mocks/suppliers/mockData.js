// Suppliers Mock Data - Independent and isolated
// DO NOT import from other modules

import img1 from '../../assets/images/profile/user-1.jpg';
import img2 from '../../assets/images/profile/user-2.jpg';
import img3 from '../../assets/images/profile/user-3.jpg';
import img4 from '../../assets/images/profile/user-4.jpg';

// Multiple Suppliers with Specific Data
const suppliersDatabase = {
  'supplier-1': {
    id: 'supplier-1',
    profile: {
      name: 'شركة التقنية المتقدمة',
      email: 'info@tech-advanced.com',
      phone: '+966112345678',
      address: 'الرياض، حي العليا، شارع العليا العام',
      registrationDate: '2023-01-01',
      status: 'نشط',
      rating: 4.7,
      totalOrders: 1250,
      totalRevenue: 2500000,
      category: 'إلكترونيات',
      specialization: 'هواتف ذكية وأجهزة لوحية',
    },
    dashboardStats: {
      totalProducts: '142',
      newOrders: '28',
      pendingInvoices: '12',
      returns: '5',
      monthlyRevenue: '456K',
      supportTickets: '8',
    },
    topCardsData: [
      {
        icon: '/images/svgs/icon-briefcase.svg',
        title: 'إجمالي المنتجات',
        digits: '142',
        bgcolor: 'primary',
      },
      {
        icon: '/images/svgs/icon-dd-cart.svg',
        title: 'الطلبات الجديدة',
        digits: '28',
        bgcolor: 'success',
      },
      {
        icon: '/images/svgs/icon-account.svg',
        title: 'الفواتير المعلقة',
        digits: '12',
        bgcolor: 'warning',
      },
      {
        icon: '/images/svgs/icon-user-male.svg',
        title: 'المرتجعات',
        digits: '5',
        bgcolor: 'error',
      },
      {
        icon: '/images/svgs/icon-dd-message-box.svg',
        title: 'الإيرادات الشهرية',
        digits: '456K',
        bgcolor: 'info',
      },
      {
        icon: '/images/svgs/icon-tasks.svg',
        title: 'تذاكر الدعم',
        digits: '8',
        bgcolor: 'secondary',
      },
    ],
    productsData: [
      {
        id: 1,
        name: 'آيفون 15 برو ماكس 256 جيجابايت',
        sku: 'IP15PM-256',
        category: 'هواتف ذكية',
        price: 1200,
        stock: 45,
        sales: 125,
        revenue: 150000,
        status: 'متوفر',
      },
      {
        id: 2,
        name: 'سامسونج جالاكسي S24',
        sku: 'SGS24-256',
        category: 'هواتف ذكية',
        price: 850,
        stock: 30,
        sales: 89,
        revenue: 75650,
        status: 'متوفر',
      },
      {
        id: 3,
        name: 'آيباد برو 12.9 بوصة',
        sku: 'IPAD-PRO-12.9',
        category: 'أجهزة لوحية',
        price: 1100,
        stock: 20,
        sales: 45,
        revenue: 49500,
        status: 'متوفر',
      },
    ],
    ordersData: [
      {
        id: 'ORD-SUP-2024-001',
        date: '2024-01-15',
        customer: 'متجر الرياض الرئيسي',
        status: 'قيد التجهيز',
        total: 15000,
        items: 12,
        priority: 'عادي',
      },
      {
        id: 'ORD-SUP-2024-002',
        date: '2024-01-14',
        customer: 'متجر جدة التجاري',
        status: 'مكتمل',
        total: 8500,
        items: 8,
        priority: 'عاجل',
      },
    ],
    invoicesData: [
      {
        id: 'INV-2024-001',
        orderId: 'ORD-SUP-2024-002',
        date: '2024-01-14',
        customer: 'متجر جدة التجاري',
        amount: 8500,
        status: 'مدفوع',
        dueDate: '2024-02-14',
        paymentDate: '2024-01-14',
      },
      {
        id: 'INV-2024-002',
        orderId: 'ORD-SUP-2024-001',
        date: '2024-01-15',
        customer: 'متجر الرياض الرئيسي',
        amount: 15000,
        status: 'معلق',
        dueDate: '2024-02-15',
        paymentDate: null,
      },
    ],
    returnsData: [
      {
        id: 'RET-SUP-2024-001',
        orderId: 'ORD-SUP-2024-002',
        product: 'سامسونج جالاكسي S24',
        reason: 'عيب في المنتج',
        status: 'معتمد',
        date: '2024-01-14',
        amount: 850,
        quantity: 1,
      },
    ],
    supportTickets: [
      {
        id: 'TKT-2024-001',
        subject: 'مشكلة في شحن الطلب ORD-2024-005',
        date: '2024-01-15 10:30',
        status: 'مفتوحة',
        priority: 'عالية',
        lastReply: 'منذ ساعتين',
      },
      {
        id: 'TKT-2024-002',
        subject: 'استفسار عن الفواتير',
        date: '2024-01-14 14:20',
        status: 'قيد المعالجة',
        priority: 'متوسطة',
        lastReply: 'منذ 5 ساعات',
      },
    ],
    chatMessages: [
      {
        id: 1,
        sender: 'support',
        name: 'فريق الدعم',
        message: 'مرحباً بك! كيف يمكننا مساعدتك اليوم؟',
        time: '10:30',
        avatar: '/images/profile/user-1.jpg',
      },
      {
        id: 2,
        sender: 'supplier',
        name: 'أنت',
        message: 'لدي استفسار حول الطلب ORD-2024-005',
        time: '10:32',
        avatar: '/images/profile/user-2.jpg',
      },
    ],
    contractData: {
      contractInfo: {
        contractNumber: 'CON-2023-00145',
        startDate: '2023-01-01',
        endDate: '2025-12-31',
        status: 'نشط',
        supplierName: 'شركة التقنية المتقدمة',
        containerName: 'منصة كونتينر',
        contractValue: '2,500,000',
        paymentTerms: '30 يوم',
        renewalOption: 'تلقائي',
      },
      contractTerms: [
        'يلتزم المورد بتوريد المنتجات وفقاً للمواصفات المتفق عليها',
        'يتم الدفع خلال 30 يوم من تاريخ استلام الفاتورة',
        'يضمن المورد جودة المنتجات المقدمة وخلوها من العيوب',
      ],
      contractHistory: [
        {
          version: '3.0',
          date: '2024-01-15',
          changes: 'تحديث شروط الدفع والتجديد التلقائي',
          status: 'نشط',
        },
      ],
      contractDocuments: [
        {
          id: 1,
          name: 'العقد الأصلي.pdf',
          type: 'عقد',
          size: '2.5 MB',
          uploadDate: '2023-01-01',
          notes: 'النسخة الموقعة من العقد',
        },
      ],
    },
    categoriesData: [
      { id: 1, name: 'هواتف ذكية', count: 45, status: 'نشط' },
      { id: 2, name: 'أجهزة لوحية', count: 15, status: 'نشط' },
    ],
    customersData: [
      {
        id: 1,
        name: 'متجر الرياض الرئيسي',
        email: 'riyadh@company.com',
        phone: '+966112345678',
        orders: 145,
        totalSpent: 350000,
        status: 'نشط',
        lastOrder: '2024-01-15',
      },
    ],
  },
  'supplier-2': {
    id: 'supplier-2',
    profile: {
      name: 'مؤسسة الأجهزة المنزلية',
      email: 'contact@home-appliances.sa',
      phone: '+966126543210',
      address: 'جدة، حي الزهراء، شارع التحلية',
      registrationDate: '2022-06-15',
      status: 'نشط',
      rating: 4.5,
      totalOrders: 890,
      totalRevenue: 1800000,
      category: 'أجهزة منزلية',
      specialization: 'أجهزة كهربائية ومنزلية',
    },
    dashboardStats: {
      totalProducts: '98',
      newOrders: '15',
      pendingInvoices: '8',
      returns: '3',
      monthlyRevenue: '320K',
      supportTickets: '5',
    },
    topCardsData: [
      {
        icon: '/images/svgs/icon-briefcase.svg',
        title: 'إجمالي المنتجات',
        digits: '98',
        bgcolor: 'primary',
      },
      {
        icon: '/images/svgs/icon-dd-cart.svg',
        title: 'الطلبات الجديدة',
        digits: '15',
        bgcolor: 'success',
      },
      {
        icon: '/images/svgs/icon-account.svg',
        title: 'الفواتير المعلقة',
        digits: '8',
        bgcolor: 'warning',
      },
      {
        icon: '/images/svgs/icon-user-male.svg',
        title: 'المرتجعات',
        digits: '3',
        bgcolor: 'error',
      },
      {
        icon: '/images/svgs/icon-dd-message-box.svg',
        title: 'الإيرادات الشهرية',
        digits: '320K',
        bgcolor: 'info',
      },
      {
        icon: '/images/svgs/icon-tasks.svg',
        title: 'تذاكر الدعم',
        digits: '5',
        bgcolor: 'secondary',
      },
    ],
    productsData: [
      {
        id: 1,
        name: 'ثلاجة LG سعة 600 لتر',
        sku: 'LG-FRIDGE-600',
        category: 'ثلاجات',
        price: 2500,
        stock: 25,
        sales: 67,
        revenue: 167500,
        status: 'متوفر',
      },
      {
        id: 2,
        name: 'غسالة سامسونج أوتوماتيك 10 كيلو',
        sku: 'SAMSUNG-WASH-10KG',
        category: 'غسالات',
        price: 1800,
        stock: 18,
        sales: 52,
        revenue: 93600,
        status: 'متوفر',
      },
      {
        id: 3,
        name: 'مكيف سبليت LG 2 طن',
        sku: 'LG-AC-2TON',
        category: 'مكيفات',
        price: 2200,
        stock: 30,
        sales: 89,
        revenue: 195800,
        status: 'متوفر',
      },
    ],
    ordersData: [
      {
        id: 'ORD-SUP2-2024-001',
        date: '2024-01-14',
        customer: 'متجر الأجهزة المنزلية جدة',
        status: 'مكتمل',
        total: 12500,
        items: 5,
        priority: 'عادي',
      },
      {
        id: 'ORD-SUP2-2024-002',
        date: '2024-01-13',
        customer: 'متجر الأجهزة الكبرى',
        status: 'قيد الشحن',
        total: 8800,
        items: 4,
        priority: 'عادي',
      },
    ],
    invoicesData: [
      {
        id: 'INV-SUP2-2024-001',
        orderId: 'ORD-SUP2-2024-001',
        date: '2024-01-14',
        customer: 'متجر الأجهزة المنزلية جدة',
        amount: 12500,
        status: 'مدفوع',
        dueDate: '2024-02-14',
        paymentDate: '2024-01-14',
      },
    ],
    returnsData: [
      {
        id: 'RET-SUP2-2024-001',
        orderId: 'ORD-SUP2-2024-002',
        product: 'مكيف سبليت LG 2 طن',
        reason: 'عيب في الضمان',
        status: 'قيد المراجعة',
        date: '2024-01-13',
        amount: 2200,
        quantity: 1,
      },
    ],
    supportTickets: [
      {
        id: 'TKT-SUP2-2024-001',
        subject: 'استفسار عن الضمان',
        date: '2024-01-14 11:20',
        status: 'مفتوحة',
        priority: 'متوسطة',
        lastReply: 'منذ 3 ساعات',
      },
    ],
    chatMessages: [
      {
        id: 1,
        sender: 'support',
        name: 'فريق الدعم',
        message: 'مرحباً! كيف يمكننا مساعدتك؟',
        time: '11:20',
        avatar: '/images/profile/user-1.jpg',
      },
      {
        id: 2,
        sender: 'supplier',
        name: 'أنت',
        message: 'لدي استفسار عن سياسة الضمان',
        time: '11:22',
        avatar: '/images/profile/user-2.jpg',
      },
    ],
    contractData: {
      contractInfo: {
        contractNumber: 'CON-2022-00089',
        startDate: '2022-06-15',
        endDate: '2025-06-14',
        status: 'نشط',
        supplierName: 'مؤسسة الأجهزة المنزلية',
        containerName: 'منصة كونتينر',
        contractValue: '1,800,000',
        paymentTerms: '45 يوم',
        renewalOption: 'يدوي',
      },
      contractTerms: [
        'توفير الأجهزة المنزلية بجودة عالية',
        'الدعم الفني للعملاء',
        'ضمان على جميع المنتجات',
      ],
      contractHistory: [
        {
          version: '2.0',
          date: '2023-12-01',
          changes: 'تحديث شروط الضمان',
          status: 'نشط',
        },
      ],
      contractDocuments: [
        {
          id: 1,
          name: 'عقد الأجهزة المنزلية.pdf',
          type: 'عقد',
          size: '2.1 MB',
          uploadDate: '2022-06-15',
          notes: 'العقد الأساسي',
        },
      ],
    },
    categoriesData: [
      { id: 1, name: 'ثلاجات', count: 25, status: 'نشط' },
      { id: 2, name: 'غسالات', count: 18, status: 'نشط' },
      { id: 3, name: 'مكيفات', count: 30, status: 'نشط' },
    ],
    customersData: [
      {
        id: 1,
        name: 'متجر الأجهزة المنزلية جدة',
        email: 'jeddah@home-appliances.com',
        phone: '+966126543210',
        orders: 98,
        totalSpent: 245000,
        status: 'نشط',
        lastOrder: '2024-01-14',
      },
    ],
  },
  'supplier-3': {
    id: 'supplier-3',
    profile: {
      name: 'شركة الملابس والموضة',
      email: 'sales@fashion-company.sa',
      phone: '+966133456789',
      address: 'الدمام، حي الفيصلية، شارع الملك فهد',
      registrationDate: '2023-03-20',
      status: 'نشط',
      rating: 4.3,
      totalOrders: 567,
      totalRevenue: 980000,
      category: 'أزياء وملابس',
      specialization: 'ملابس رجالية ونسائية',
    },
    dashboardStats: {
      totalProducts: '234',
      newOrders: '42',
      pendingInvoices: '18',
      returns: '12',
      monthlyRevenue: '280K',
      supportTickets: '11',
    },
    topCardsData: [
      {
        icon: '/images/svgs/icon-briefcase.svg',
        title: 'إجمالي المنتجات',
        digits: '234',
        bgcolor: 'primary',
      },
      {
        icon: '/images/svgs/icon-dd-cart.svg',
        title: 'الطلبات الجديدة',
        digits: '42',
        bgcolor: 'success',
      },
      {
        icon: '/images/svgs/icon-account.svg',
        title: 'الفواتير المعلقة',
        digits: '18',
        bgcolor: 'warning',
      },
      {
        icon: '/images/svgs/icon-user-male.svg',
        title: 'المرتجعات',
        digits: '12',
        bgcolor: 'error',
      },
      {
        icon: '/images/svgs/icon-dd-message-box.svg',
        title: 'الإيرادات الشهرية',
        digits: '280K',
        bgcolor: 'info',
      },
      {
        icon: '/images/svgs/icon-tasks.svg',
        title: 'تذاكر الدعم',
        digits: '11',
        bgcolor: 'secondary',
      },
    ],
    productsData: [
      {
        id: 1,
        name: 'قميص رجالي قطني أبيض',
        sku: 'SHIRT-M-WHITE',
        category: 'ملابس رجالية',
        price: 89,
        stock: 150,
        sales: 234,
        revenue: 20826,
        status: 'متوفر',
      },
      {
        id: 2,
        name: 'فساتين نسائية صيفية',
        sku: 'DRESS-W-SUMMER',
        category: 'ملابس نسائية',
        price: 145,
        stock: 200,
        sales: 189,
        revenue: 27405,
        status: 'متوفر',
      },
      {
        id: 3,
        name: 'جينز أزرق فاتح',
        sku: 'JEANS-BLUE-LIGHT',
        category: 'ملابس رجالية',
        price: 120,
        stock: 180,
        sales: 156,
        revenue: 18720,
        status: 'متوفر',
      },
    ],
    ordersData: [
      {
        id: 'ORD-SUP3-2024-001',
        date: '2024-01-15',
        customer: 'متجر الموضة الحديثة',
        status: 'قيد التجهيز',
        total: 3200,
        items: 25,
        priority: 'عادي',
      },
      {
        id: 'ORD-SUP3-2024-002',
        date: '2024-01-14',
        customer: 'بوتيك الأزياء الراقية',
        status: 'مكتمل',
        total: 1850,
        items: 12,
        priority: 'عادي',
      },
    ],
    invoicesData: [
      {
        id: 'INV-SUP3-2024-001',
        orderId: 'ORD-SUP3-2024-002',
        date: '2024-01-14',
        customer: 'بوتيك الأزياء الراقية',
        amount: 1850,
        status: 'مدفوع',
        dueDate: '2024-02-14',
        paymentDate: '2024-01-14',
      },
      {
        id: 'INV-SUP3-2024-002',
        orderId: 'ORD-SUP3-2024-001',
        date: '2024-01-15',
        customer: 'متجر الموضة الحديثة',
        amount: 3200,
        status: 'معلق',
        dueDate: '2024-02-15',
        paymentDate: null,
      },
    ],
    returnsData: [
      {
        id: 'RET-SUP3-2024-001',
        orderId: 'ORD-SUP3-2024-002',
        product: 'فساتين نسائية صيفية',
        reason: 'غير مناسب',
        status: 'معتمد',
        date: '2024-01-14',
        amount: 145,
        quantity: 1,
      },
    ],
    supportTickets: [
      {
        id: 'TKT-SUP3-2024-001',
        subject: 'استفسار عن المقاسات',
        date: '2024-01-15 09:15',
        status: 'مفتوحة',
        priority: 'منخفضة',
        lastReply: 'منذ ساعة',
      },
    ],
    chatMessages: [
      {
        id: 1,
        sender: 'support',
        name: 'فريق الدعم',
        message: 'مرحباً! نحن هنا لمساعدتك',
        time: '09:15',
        avatar: '/images/profile/user-1.jpg',
      },
      {
        id: 2,
        sender: 'supplier',
        name: 'أنت',
        message: 'هل لديكم دليل المقاسات؟',
        time: '09:17',
        avatar: '/images/profile/user-2.jpg',
      },
    ],
    contractData: {
      contractInfo: {
        contractNumber: 'CON-2023-00234',
        startDate: '2023-03-20',
        endDate: '2026-03-19',
        status: 'نشط',
        supplierName: 'شركة الملابس والموضة',
        containerName: 'منصة كونتينر',
        contractValue: '980,000',
        paymentTerms: '30 يوم',
        renewalOption: 'تلقائي',
      },
      contractTerms: [
        'توفير مجموعة متنوعة من الملابس',
        'ضمان جودة الأقمشة والخياطة',
        'إمكانية الاستبدال خلال 7 أيام',
      ],
      contractHistory: [
        {
          version: '1.0',
          date: '2023-03-20',
          changes: 'النسخة الأولى من العقد',
          status: 'نشط',
        },
      ],
      contractDocuments: [
        {
          id: 1,
          name: 'عقد الملابس والموضة.pdf',
          type: 'عقد',
          size: '1.8 MB',
          uploadDate: '2023-03-20',
          notes: 'العقد الأساسي',
        },
      ],
    },
    categoriesData: [
      { id: 1, name: 'ملابس رجالية', count: 120, status: 'نشط' },
      { id: 2, name: 'ملابس نسائية', count: 114, status: 'نشط' },
    ],
    customersData: [
      {
        id: 1,
        name: 'متجر الموضة الحديثة',
        email: 'info@modern-fashion.com',
        phone: '+966133456789',
        orders: 89,
        totalSpent: 125600,
        status: 'نشط',
        lastOrder: '2024-01-15',
      },
    ],
  },
};

// Default supplier (for when no specific supplier is selected)
const defaultSupplierId = 'supplier-1';

// Helper function to get supplier data (can be used when supplier selection is implemented)
export const getSupplierData = (supplierId = defaultSupplierId) => {
  return suppliersDatabase[supplierId] || suppliersDatabase[defaultSupplierId];
};

// Export default supplier data (current implementation)
const defaultSupplier = suppliersDatabase[defaultSupplierId];

export const dashboardStats = defaultSupplier.dashboardStats;
export const topCardsData = defaultSupplier.topCardsData;
export const supplierProfile = defaultSupplier.profile;
export const productsData = defaultSupplier.productsData;
export const ordersData = defaultSupplier.ordersData;
export const invoicesData = defaultSupplier.invoicesData;
export const returnsData = defaultSupplier.returnsData;
export const supportTickets = defaultSupplier.supportTickets;
export const chatMessages = defaultSupplier.chatMessages;
export const contractData = defaultSupplier.contractData;
export const categoriesData = defaultSupplier.categoriesData;
export const customersData = defaultSupplier.customersData;

// Revenue chart data for RevenueUpdates component (supplier-specific)
export const revenueChartData = {
  categories: ['16/08', '17/08', '18/08', '19/08', '20/08', '21/08', '22/08'],
  series: [
    {
      name: 'Supplier Revenue',
      data: [1.2, 1.8, 1.5, 2.0, 1.3, 1.0],
    },
    {
      name: 'Platform Fees',
      data: [-0.6, -0.4, -0.75, -0.5, -0.3, -0.45],
    },
  ],
  totalRevenue: '$456,000',
  supplierRevenue: '$410,400',
  platformFees: '$45,600',
};

// Customers chart data for Customers component
export const customersChartData = {
  series: [20, 18, 25, 15, 20, 30],
  total: '28', // New orders
};

// Selling products data for SellingProducts component
export const sellingProductsData = [
  {
    product: 'آيفون 15 برو ماكس',
    price: '150,000',
    percent: 58,
    color: 'primary',
  },
  {
    product: 'سامسونج جالاكسي S24',
    price: '75,650',
    percent: 32,
    color: 'secondary',
  },
];

// Weekly stats data for WeeklyStats component
export const weeklyStatsData = {
  chartData: [3, 10, 3, 6, 3],
  stats: [
    {
      title: 'أفضل منتج',
      subtitle: 'آيفون 15 برو ماكس',
      percent: '58',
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
      title: 'أكثر طلبات',
      subtitle: 'إلكترونيات',
      percent: '12',
      color: '#F44336',
      lightcolor: '#FFCDD2',
    },
  ],
};

// Monthly earnings data for MonthlyEarnings component
export const monthlyEarningsData = {
  chartData: [18, 50, 16, 30, 8, 42, 16],
  total: '$95,200',
  percentage: '+10.8%',
};

// Yearly breakup data for YearlyBreakup component
export const yearlyBreakupData = {
  series: [32, 35, 33],
  total: '$456,000',
  percentage: '+14.5%',
  years: ['2025', '2024'],
};

// Top performers data for TopPerformers component
export const topPerformersData = [
  {
    id: '1',
    imgsrc: img1,
    name: 'آيفون 15 برو ماكس',
    post: 'هواتف ذكية',
    pname: 'آبل',
    status: 'High',
    budget: '150.0',
  },
  {
    id: '2',
    imgsrc: img2,
    name: 'سامسونج جالاكسي S24',
    post: 'هواتف ذكية',
    pname: 'سامسونج',
    status: 'Medium',
    budget: '75.6',
  },
  {
    id: '3',
    imgsrc: img3,
    name: 'آيباد برو 12.9',
    post: 'أجهزة لوحية',
    pname: 'آبل',
    status: 'Low',
    budget: '49.5',
  },
  {
    id: '4',
    imgsrc: img4,
    name: 'لابتوب ديل XPS',
    post: 'لابتوب',
    pname: 'ديل',
    status: 'Medium',
    budget: '63.0',
  },
];

