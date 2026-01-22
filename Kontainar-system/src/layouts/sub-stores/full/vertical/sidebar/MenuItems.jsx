import { uniqueId } from 'lodash';
import {
  IconHome,
  IconPackage,
  IconShoppingCart,
  IconReportAnalytics,
  IconCash,
  IconSettings,
  IconPoint,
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
    href: '/sub-stores',
  },

  // =====================
  // المنتجات (عرض فقط)
  // =====================
  { navlabel: true, subheader: 'المنتجات' },
  {
    id: uniqueId(),
    title: 'المنتجات المنشورة',
    icon: IconPackage,
    href: '/sub-stores/products',
  },

  // =====================
  // الطلبات
  // =====================
  { navlabel: true, subheader: 'الطلبات' },
  {
    id: uniqueId(),
    title: 'الطلبات',
    icon: IconShoppingCart,
    href: '/sub-stores/orders',
    children: [
      {
        id: uniqueId(),
        title: 'جميع الطلبات',
        icon: IconPoint,
        href: '/sub-stores/orders/list',
      },
      {
        id: uniqueId(),
        title: 'تتبع الطلبات',
        icon: IconPoint,
        href: '/sub-stores/orders/tracking',
      },
    ],
  },

  // =====================
  // التحليلات والتقارير
  // =====================
  { navlabel: true, subheader: 'التقارير والإحصائيات' },
  {
    id: uniqueId(),
    title: 'التقارير',
    icon: IconReportAnalytics,
    href: '/sub-stores/analytics',
    children: [
      {
        id: uniqueId(),
        title: 'تقارير المبيعات',
        icon: IconPoint,
        href: '/sub-stores/analytics/sales',
      },
      {
        id: uniqueId(),
        title: 'تقارير المخزون',
        icon: IconPoint,
        href: '/sub-stores/analytics/inventory',
      },
      {
        id: uniqueId(),
        title: 'تقارير العملاء',
        icon: IconPoint,
        href: '/sub-stores/analytics/customers',
      },
    ],
  },

  // =====================
  // المدفوعات
  // =====================
  { navlabel: true, subheader: 'المدفوعات' },
  {
    id: uniqueId(),
    title: 'المدفوعات',
    icon: IconCash,
    href: '/sub-stores/payments',
  },

  // =====================
  // إعدادات المتجر
  // =====================
  { navlabel: true, subheader: 'الإعدادات' },
  {
    id: uniqueId(),
    title: 'تفاصيل المتجر',
    icon: IconSettings,
    href: '/sub-stores/settings',
  },
];

export default Menuitems;
