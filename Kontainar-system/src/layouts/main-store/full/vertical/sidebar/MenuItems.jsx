import { uniqueId } from 'lodash';
import {
  IconHome,
  IconPackage,
  IconShoppingCart,
  IconReportAnalytics,
  IconArrowsLeftRight,
  IconBuildingWarehouse,
  IconSettings,
  IconPoint,
  IconCategory,
  IconUsers,
  IconReceipt,
  IconAdjustments,
} from '@tabler/icons-react';

const Menuitems = [
  // ===== الرئيسية =====
  {
    navlabel: true,
    subheader: 'الرئيسية',
  },
  {
    id: uniqueId(),
    title: 'لوحة التحكم',
    icon: IconHome,
    href: '/main-store/dashboard',
  },

  // =====================
  // إدارة المتجر الرئيسي
  // =====================
  { navlabel: true, subheader: 'إدارة المتجر الرئيسي' },

  {
    id: uniqueId(),
    title: 'المنتجات',
    icon: IconPackage,
    href: '/main-store/products',
    children: [
      {
        id: uniqueId(),
        title: 'جميع المنتجات',
        icon: IconPoint,
        href: '/main-store/products/list',
      },
      {
        id: uniqueId(),
        title: 'إضافة منتج',
        icon: IconPoint,
        href: '/main-store/products/add',
      },
    ],
  },

  {
    id: uniqueId(),
    title: 'الأقسام والفئات',
    icon: IconCategory,
    href: '/main-store/categories',
    children: [
      {
        id: uniqueId(),
        title: 'الأقسام الرئيسية',
        icon: IconPoint,
        href: '/main-store/categories/main',
      },
      {
        id: uniqueId(),
        title: 'الأقسام الفرعية',
        icon: IconPoint,
        href: '/main-store/categories/sub',
      },
    ],
  },

  {
    id: uniqueId(),
    title: 'الطلبات',
    icon: IconShoppingCart,
    href: '/main-store/store-orders',
    children: [
      {
        id: uniqueId(),
        title: 'جميع الطلبات',
        icon: IconPoint,
        href: '/main-store/store-orders/list',
      },
      {
        id: uniqueId(),
        title: 'الطلبات الجديدة',
        icon: IconPoint,
        href: '/main-store/store-orders/pending',
      },
    ],
  },

  {
    id: uniqueId(),
    title: 'العملاء',
    icon: IconUsers,
    href: '/main-store/customers',
    children: [
      {
        id: uniqueId(),
        title: 'قائمة العملاء',
        icon: IconPoint,
        href: '/main-store/customers/list',
      },
      {
        id: uniqueId(),
        title: 'مجموعات العملاء',
        icon: IconPoint,
        href: '/main-store/customers/groups',
      },
    ],
  },

  // =====================
  // نشر المنتجات للمتاجر الفرعية
  // =====================
  { navlabel: true, subheader: 'المتاجر الفرعية' },

  {
    id: uniqueId(),
    title: 'نشر المنتجات',
    icon: IconArrowsLeftRight,
    href: '/main-store/publishing-products',
  },

  {
    id: uniqueId(),
    title: 'إدارة المتاجر الفرعية',
    icon: IconBuildingWarehouse,
    href: '/main-store/substores',
    children: [
      {
        id: uniqueId(),
        title: 'قائمة المتاجر',
        icon: IconPoint,
        href: '/main-store/substores/list',
      },
      {
        id: uniqueId(),
        title: 'إعدادات المتاجر',
        icon: IconSettings,
        href: '/main-store/substores/settings',
      },
      {
        id: uniqueId(),
        title: 'الموافقات',
        icon: IconPoint,
        href: '/main-store/substores/approvals',
      },
    ],
  },

  {
    id: uniqueId(),
    title: 'طلبات المتاجر الفرعية',
    icon: IconReceipt,
    href: '/main-store/orders',
    children: [
      {
        id: uniqueId(),
        title: 'جميع الطلبات',
        icon: IconPoint,
        href: '/main-store/orders/list',
      },
      {
        id: uniqueId(),
        title: 'تتبع الطلبات',
        icon: IconPoint,
        href: '/main-store/orders/tracking',
      },
    ],
  },

  // =====================
  // التقارير والإعدادات
  // =====================
  { navlabel: true, subheader: 'التقارير والإعدادات' },

  {
    id: uniqueId(),
    title: 'التقارير',
    icon: IconReportAnalytics,
    href: '/main-store/analytics',
    children: [
      {
        id: uniqueId(),
        title: 'تقارير المبيعات',
        icon: IconPoint,
        href: '/main-store/analytics/sales',
      },
      {
        id: uniqueId(),
        title: 'تقارير المخزون',
        icon: IconPoint,
        href: '/main-store/analytics/inventory',
      },
      {
        id: uniqueId(),
        title: 'تقارير العملاء',
        icon: IconPoint,
        href: '/main-store/analytics/customers',
      },
    ],
  },

  {
    id: uniqueId(),
    title: 'إعدادات المتجر',
    icon: IconAdjustments,
    href: '/main-store/settings',
    children: [
      {
        id: uniqueId(),
        title: 'الإعدادات العامة',
        icon: IconPoint,
        href: '/main-store/settings/general',
      },
      {
        id: uniqueId(),
        title: 'طرق الدفع',
        icon: IconPoint,
        href: '/main-store/settings/payment',
      },
      {
        id: uniqueId(),
        title: 'الشحن والتوصيل',
        icon: IconPoint,
        href: '/main-store/settings/shipping',
      },
    ],
  },
];

export default Menuitems;

