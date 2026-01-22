// Suppliers Mock Data - Comprehensive data for each supplier
export const suppliersData = [
  {
    id: 1,
    name: 'شركة التقنية المتقدمة للإلكترونيات',
    companyName: 'Advanced Tech Electronics Co.',
    domain: 'advancedtech.com',
    status: 'active',
    contactPerson: 'أحمد محمد العلي',
    email: 'ahmed@advancedtech.com',
    phone: '+966501234567',
    website: 'https://advancedtech.com',
    rating: 4.8,
    category: 'إلكترونيات',
    region: 'الرياض',
    city: 'الرياض',
    address: 'طريق الملك فهد، حي النخيل، الرياض 12345',
    logo: null,
    
    // Supplier-specific fields
    supplierType: 'manufacturer',
    contractStatus: 'active',
    contractStartDate: '2023-01-15',
    contractEndDate: '2025-01-14',
    paymentTerms: 'Net 30',
    deliveryZones: ['السعودية', 'الخليج', 'الدول العربية'],
    minimumOrder: 50000,
    leadTime: 7, // days
    returnPolicy: '30 يوم',
    
    // Performance metrics
    totalOrders: 345,
    totalValue: 2450000,
    onTimeDelivery: 98,
    qualityRating: 4.9,
    responseTime: 2, // hours
    
    // Additional details
    tags: ['موثوق', 'تسليم سريع'],
    certifications: ['ISO 9001', 'CE', 'RoHS'],
    products: ['أجهزة لوحية', 'هواتف ذكية', 'ملحقات'],
    
    createdAt: '2023-01-15',
    lastActivity: '2024-01-20',
    
    performance: {
      last30Days: {
        orders: 28,
        value: 245000,
        onTimeRate: 98,
      },
      last90Days: {
        orders: 85,
        value: 735000,
        onTimeRate: 97,
      },
      lastYear: {
        orders: 345,
        value: 2450000,
        onTimeRate: 98,
      },
    },
  },
  {
    id: 2,
    name: 'مؤسسة الأقمشة والموضة الفاخرة',
    companyName: 'Luxury Fabrics & Fashion Est.',
    domain: 'luxuryfabrics.com',
    status: 'active',
    contactPerson: 'فاطمة أحمد الشمري',
    email: 'fatima@luxuryfabrics.com',
    phone: '+966501234568',
    website: 'https://luxuryfabrics.com',
    rating: 4.6,
    category: 'موضة وملابس',
    region: 'الرياض',
    city: 'الرياض',
    address: 'طريق التحلية، حي الروضة، الرياض 12346',
    logo: null,
    
    supplierType: 'wholesaler',
    contractStatus: 'active',
    contractStartDate: '2023-03-20',
    contractEndDate: '2025-03-19',
    paymentTerms: 'Net 45',
    deliveryZones: ['السعودية', 'الخليج'],
    minimumOrder: 30000,
    leadTime: 14,
    returnPolicy: '60 يوم',
    
    totalOrders: 267,
    totalValue: 1850000,
    onTimeDelivery: 95,
    qualityRating: 4.7,
    responseTime: 3,
    
    tags: ['جودة عالية', 'تشكيلة واسعة'],
    certifications: ['OEKO-TEX', 'GOTS'],
    products: ['أقمشة فاخرة', 'ملابس جاهزة', 'إكسسوارات'],
    
    createdAt: '2023-03-20',
    lastActivity: '2024-01-19',
    
    performance: {
      last30Days: {
        orders: 22,
        value: 185000,
        onTimeRate: 95,
      },
      last90Days: {
        orders: 67,
        value: 555000,
        onTimeRate: 94,
      },
      lastYear: {
        orders: 267,
        value: 1850000,
        onTimeRate: 95,
      },
    },
  },
  {
    id: 3,
    name: 'شركة المواد الغذائية الطازجة',
    companyName: 'Fresh Foods Materials Co.',
    domain: 'freshfoods.com',
    status: 'active',
    contactPerson: 'محمد عبدالله السعيد',
    email: 'mohammed@freshfoods.com',
    phone: '+966501234569',
    website: 'https://freshfoods.com',
    rating: 4.9,
    category: 'أغذية ومشروبات',
    region: 'الشرقية',
    city: 'الدمام',
    address: 'شارع الأمير محمد، حي الفيصلية، الدمام 31411',
    logo: null,
    
    supplierType: 'distributor',
    contractStatus: 'active',
    contractStartDate: '2023-06-10',
    contractEndDate: '2025-06-09',
    paymentTerms: 'Net 15',
    deliveryZones: ['الشرقية', 'الرياض', 'الخليج'],
    minimumOrder: 20000,
    leadTime: 3,
    returnPolicy: '7 أيام',
    
    totalOrders: 456,
    totalValue: 1680000,
    onTimeDelivery: 99,
    qualityRating: 4.9,
    responseTime: 1,
    
    tags: ['تسليم فوري', 'أفضل مورد'],
    certifications: ['HACCP', 'ISO 22000', 'Halal'],
    products: ['مواد غذائية', 'منتجات طازجة', 'مشروبات'],
    
    createdAt: '2023-06-10',
    lastActivity: '2024-01-21',
    
    performance: {
      last30Days: {
        orders: 38,
        value: 168000,
        onTimeRate: 99,
      },
      last90Days: {
        orders: 114,
        value: 504000,
        onTimeRate: 99,
      },
      lastYear: {
        orders: 456,
        value: 1680000,
        onTimeRate: 99,
      },
    },
  },
  {
    id: 4,
    name: 'مؤسسة الأثاث المنزلي الراقي',
    companyName: 'Elite Home Furniture Est.',
    domain: 'elitefurniture.com',
    status: 'pending',
    contactPerson: 'سارة علي المطيري',
    email: 'sara@elitefurniture.com',
    phone: '+966501234570',
    website: 'https://elitefurniture.com',
    rating: 4.3,
    category: 'أثاث ومفروشات',
    region: 'مكة المكرمة',
    city: 'جدة',
    address: 'طريق المدينة، حي الروضة، جدة 21442',
    logo: null,
    
    supplierType: 'manufacturer',
    contractStatus: 'pending',
    contractStartDate: '2024-01-05',
    contractEndDate: '2026-01-04',
    paymentTerms: 'Net 60',
    deliveryZones: ['مكة المكرمة', 'الرياض'],
    minimumOrder: 100000,
    leadTime: 21,
    returnPolicy: '14 يوم',
    
    totalOrders: 45,
    totalValue: 890000,
    onTimeDelivery: 88,
    qualityRating: 4.4,
    responseTime: 4,
    
    tags: ['جديد', 'أثاث فاخر'],
    certifications: ['ISO 9001', 'FSC'],
    products: ['أثاث غرف نوم', 'أثاث مكتبي', 'ديكور'],
    
    createdAt: '2024-01-05',
    lastActivity: '2024-01-18',
    
    performance: {
      last30Days: {
        orders: 5,
        value: 89000,
        onTimeRate: 88,
      },
      last90Days: {
        orders: 15,
        value: 267000,
        onTimeRate: 87,
      },
      lastYear: {
        orders: 45,
        value: 890000,
        onTimeRate: 88,
      },
    },
  },
  {
    id: 5,
    name: 'شركة مستلزمات التجميل العالمية',
    companyName: 'Global Beauty Supplies Co.',
    domain: 'globalbeauty.com',
    status: 'active',
    contactPerson: 'نورة خالد الدوسري',
    email: 'noura@globalbeauty.com',
    phone: '+966501234571',
    website: 'https://globalbeauty.com',
    rating: 4.7,
    category: 'تجميل وعناية شخصية',
    region: 'الرياض',
    city: 'الرياض',
    address: 'طريق الملك عبدالعزيز، حي العليا، الرياض 12211',
    logo: null,
    
    supplierType: 'importer',
    contractStatus: 'active',
    contractStartDate: '2023-02-14',
    contractEndDate: '2025-02-13',
    paymentTerms: 'Net 30',
    deliveryZones: ['السعودية', 'الخليج', 'الدول العربية'],
    minimumOrder: 40000,
    leadTime: 10,
    returnPolicy: '30 يوم',
    
    totalOrders: 298,
    totalValue: 2180000,
    onTimeDelivery: 96,
    qualityRating: 4.8,
    responseTime: 2,
    
    tags: ['علامات عالمية', 'تسليم سريع'],
    certifications: ['GMP', 'FDA', 'Cruelty-Free'],
    products: ['مستحضرات تجميل', 'عطور', 'عناية بالبشرة'],
    
    createdAt: '2023-02-14',
    lastActivity: '2024-01-20',
    
    performance: {
      last30Days: {
        orders: 25,
        value: 218000,
        onTimeRate: 96,
      },
      last90Days: {
        orders: 75,
        value: 654000,
        onTimeRate: 95,
      },
      lastYear: {
        orders: 298,
        value: 2180000,
        onTimeRate: 96,
      },
    },
  },
  {
    id: 6,
    name: 'مؤسسة الأدوات الرياضية المتخصصة',
    companyName: 'Specialized Sports Equipment Est.',
    domain: 'sportsequip.com',
    status: 'active',
    contactPerson: 'خالد محمد البقمي',
    email: 'khalid@sportsequip.com',
    phone: '+966501234572',
    website: 'https://sportsequip.com',
    rating: 4.5,
    category: 'رياضة ولياقة',
    region: 'الرياض',
    city: 'الرياض',
    address: 'طريق العروبة، حي الصفا، الرياض 11564',
    logo: null,
    
    supplierType: 'wholesaler',
    contractStatus: 'active',
    contractStartDate: '2023-05-18',
    contractEndDate: '2025-05-17',
    paymentTerms: 'Net 45',
    deliveryZones: ['السعودية', 'الخليج'],
    minimumOrder: 35000,
    leadTime: 12,
    returnPolicy: '45 يوم',
    
    totalOrders: 189,
    totalValue: 1450000,
    onTimeDelivery: 93,
    qualityRating: 4.6,
    responseTime: 3,
    
    tags: ['معدات احترافية', 'جودة مضمونة'],
    certifications: ['ISO 9001', 'CE'],
    products: ['معدات رياضية', 'ملابس رياضية', 'مكملات'],
    
    createdAt: '2023-05-18',
    lastActivity: '2024-01-17',
    
    performance: {
      last30Days: {
        orders: 16,
        value: 145000,
        onTimeRate: 93,
      },
      last90Days: {
        orders: 48,
        value: 435000,
        onTimeRate: 92,
      },
      lastYear: {
        orders: 189,
        value: 1450000,
        onTimeRate: 93,
      },
    },
  },
  {
    id: 7,
    name: 'شركة الأجهزة المنزلية الذكية',
    companyName: 'Smart Home Appliances Co.',
    domain: 'smarthome.com',
    status: 'suspended',
    contactPerson: 'عبدالرحمن سعيد النمري',
    email: 'abdulrahman@smarthome.com',
    phone: '+966501234573',
    website: 'https://smarthome.com',
    rating: 3.8,
    category: 'إلكترونيات',
    region: 'الشرقية',
    city: 'الخبر',
    address: 'شارع الملك فيصل، حي الثقبة، الخبر 31952',
    logo: null,
    
    supplierType: 'distributor',
    contractStatus: 'suspended',
    contractStartDate: '2023-07-30',
    contractEndDate: '2025-07-29',
    paymentTerms: 'Net 30',
    deliveryZones: ['الشرقية'],
    minimumOrder: 60000,
    leadTime: 15,
    returnPolicy: '30 يوم',
    
    totalOrders: 78,
    totalValue: 920000,
    onTimeDelivery: 82,
    qualityRating: 3.9,
    responseTime: 6,
    
    tags: ['معلق'],
    certifications: ['CE', 'FCC'],
    products: ['أجهزة منزلية', 'أجهزة ذكية', 'إلكترونيات'],
    
    createdAt: '2023-07-30',
    lastActivity: '2024-01-10',
    
    performance: {
      last30Days: {
        orders: 3,
        value: 92000,
        onTimeRate: 80,
      },
      last90Days: {
        orders: 12,
        value: 276000,
        onTimeRate: 81,
      },
      lastYear: {
        orders: 78,
        value: 920000,
        onTimeRate: 82,
      },
    },
  },
  {
    id: 8,
    name: 'مؤسسة الألعاب التعليمية والترفيهية',
    companyName: 'Educational & Entertainment Toys Est.',
    domain: 'edutoys.com',
    status: 'active',
    contactPerson: 'ريم عبدالله القحطاني',
    email: 'reem@edutoys.com',
    phone: '+966501234574',
    website: 'https://edutoys.com',
    rating: 4.7,
    category: 'ألعاب وترفيه',
    region: 'الرياض',
    city: 'الرياض',
    address: 'طريق الخرج، حي النسيم، الرياض 11564',
    logo: null,
    
    supplierType: 'importer',
    contractStatus: 'active',
    contractStartDate: '2023-04-22',
    contractEndDate: '2025-04-21',
    paymentTerms: 'Net 30',
    deliveryZones: ['السعودية', 'الخليج', 'الدول العربية'],
    minimumOrder: 25000,
    leadTime: 8,
    returnPolicy: '60 يوم',
    
    totalOrders: 312,
    totalValue: 1560000,
    onTimeDelivery: 97,
    qualityRating: 4.8,
    responseTime: 2,
    
    tags: ['ألعاب آمنة', 'تعليمية'],
    certifications: ['CE', 'ASTM', 'EN71'],
    products: ['ألعاب تعليمية', 'ألعاب ترفيهية', 'كتب أطفال'],
    
    createdAt: '2023-04-22',
    lastActivity: '2024-01-21',
    
    performance: {
      last30Days: {
        orders: 26,
        value: 156000,
        onTimeRate: 97,
      },
      last90Days: {
        orders: 78,
        value: 468000,
        onTimeRate: 96,
      },
      lastYear: {
        orders: 312,
        value: 1560000,
        onTimeRate: 97,
      },
    },
  },
];

// Available statuses for filter
export const supplierStatuses = [
  { value: 'all', label: 'جميع الحالات' },
  { value: 'active', label: 'نشط' },
  { value: 'pending', label: 'قيد المراجعة' },
  { value: 'suspended', label: 'معلق' },
];

// Available categories for filter
export const supplierCategories = [
  { value: 'all', label: 'جميع الفئات' },
  { value: 'إلكترونيات', label: 'إلكترونيات' },
  { value: 'موضة وملابس', label: 'موضة وملابس' },
  { value: 'أغذية ومشروبات', label: 'أغذية ومشروبات' },
  { value: 'أثاث ومفروشات', label: 'أثاث ومفروشات' },
  { value: 'تجميل وعناية شخصية', label: 'تجميل وعناية شخصية' },
  { value: 'رياضة ولياقة', label: 'رياضة ولياقة' },
  { value: 'ألعاب وترفيه', label: 'ألعاب وترفيه' },
];

// Available regions for filter
export const supplierRegions = [
  { value: 'all', label: 'جميع المناطق' },
  { value: 'الرياض', label: 'الرياض' },
  { value: 'مكة المكرمة', label: 'مكة المكرمة' },
  { value: 'الشرقية', label: 'الشرقية' },
  { value: 'المدينة المنورة', label: 'المدينة المنورة' },
];

// Supplier types for filter
export const supplierTypes = [
  { value: 'all', label: 'جميع الأنواع' },
  { value: 'manufacturer', label: 'مصنع' },
  { value: 'wholesaler', label: 'تاجر جملة' },
  { value: 'distributor', label: 'موزع' },
  { value: 'importer', label: 'مستورد' },
];

// Sort options
export const sortOptions = [
  { value: 'name', label: 'ترتيب حسب الاسم' },
  { value: 'totalOrders', label: 'ترتيب حسب الطلبات' },
  { value: 'totalValue', label: 'ترتيب حسب القيمة' },
  { value: 'rating', label: 'ترتيب حسب التقييم' },
  { value: 'onTimeDelivery', label: 'ترتيب حسب التسليم' },
];

