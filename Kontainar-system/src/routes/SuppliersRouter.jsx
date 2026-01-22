import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';

import Loadable from '../layouts/shared/loadable/Loadable.jsx';

/* ***Layouts**** */
const SuppliersFullLayout = Loadable(
  lazy(() => import('../layouts/suppliers/full/FullLayout.jsx')),
);
const SuppliersBlankLayout = Loadable(
  lazy(() => import('../layouts/suppliers/blank/BlankLayout.jsx')),
);

/* ****Pages***** */
const SuppliersDashboard = Loadable(
  lazy(() => import('../views/suppliers/dashboard/dashboard.jsx')),
);
const SuppliersSelector = Loadable(
  lazy(() => import('../views/suppliers/select/SuppliersSelector.jsx')),
);

// Products Components
const ProductsList = Loadable(
  lazy(() => import('../views/suppliers/products/list/ProductsList.jsx')),
);
const ProductsCategories = Loadable(
  lazy(() => import('../views/suppliers/products/categories/ProductsCategories.jsx')),
);
const ProductsStatistics = Loadable(
  lazy(() => import('../views/suppliers/products/statistics/ProductsStatistics.jsx')),
);

// Orders Components
const OrdersNew = Loadable(lazy(() => import('../views/suppliers/orders/new/OrdersNew.jsx')));
const OrdersHistory = Loadable(
  lazy(() => import('../views/suppliers/orders/history/OrdersHistory.jsx')),
);
const OrdersTracking = Loadable(
  lazy(() => import('../views/suppliers/orders/tracking/OrdersTracking.jsx')),
);

// Invoices Components
const InvoicesList = Loadable(
  lazy(() => import('../views/suppliers/invoices/list/InvoicesList.jsx')),
);
const InvoicesPayments = Loadable(
  lazy(() => import('../views/suppliers/invoices/payments/InvoicesPayments.jsx')),
);

// Returns Components
const ReturnsList = Loadable(lazy(() => import('../views/suppliers/returns/list/ReturnsList.jsx')));
const ReturnsDamaged = Loadable(
  lazy(() => import('../views/suppliers/returns/damaged/ReturnsDamaged.jsx')),
);

// Support & Contract Components
const Support = Loadable(lazy(() => import('../views/suppliers/support/Support.jsx')));
const Contract = Loadable(lazy(() => import('../views/suppliers/contract/Contract.jsx')));

// Profile Component
const Profile = Loadable(lazy(() => import('../views/suppliers/profile/Profile.jsx')));

// ====== INDEPENDENT SUPPLIERS VIEWS ======

// Analytics Components
const SalesReports = Loadable(
  lazy(() => import('../views/suppliers/analytics/sales/SalesReports.jsx')),
);
const InventoryReports = Loadable(
  lazy(() => import('../views/suppliers/analytics/inventory/InventoryReports.jsx')),
);
const ProductsReports = Loadable(
  lazy(() => import('../views/suppliers/analytics/products/ProductsReports.jsx')),
);
const CustomerReports = Loadable(
  lazy(() => import('../views/suppliers/analytics/customers/CustomerReports.jsx')),
);
const PerformanceReports = Loadable(
  lazy(() => import('../views/suppliers/analytics/performance/PerformanceReports.jsx')),
);

// CRM Components
const Customers = Loadable(lazy(() => import('../views/suppliers/customers/Customers.jsx')));

// Catalog Components
const CategoriesManager = Loadable(
  lazy(() => import('../views/suppliers/catalog/categories/CategoriesManager.jsx')),
);
const BrandsManager = Loadable(
  lazy(() => import('../views/suppliers/catalog/brands/BrandsManager.jsx')),
);

const SuppliersRouter = [
  // Suppliers Selection Route with BlankLayout
  {
    path: '/suppliers',
    element: <SuppliersBlankLayout />,
    children: [
      {
        index: true,
        element: <SuppliersSelector />,
      },
      {
        path: '/suppliers/select',
        element: <SuppliersSelector />,
      },
    ],
  },
  // Suppliers Routes with FullLayout (after selecting a supplier)
  {
    path: '/suppliers/:supplierId',
    element: <SuppliersFullLayout />,
    children: [
      { index: true, element: <SuppliersDashboard /> },
      { path: '/suppliers/:supplierId/dashboard', element: <SuppliersDashboard /> },

      // ================= Products =================
      {
        path: '/suppliers/:supplierId/products/list',
        element: <ProductsList />,
      },
      {
        path: '/suppliers/:supplierId/products/categories',
        element: <ProductsCategories />,
      },
      {
        path: '/suppliers/:supplierId/products/statistics',
        element: <ProductsStatistics />,
      },

      // ================= Orders =================
      {
        path: '/suppliers/:supplierId/orders/new',
        element: <OrdersNew />,
      },
      {
        path: '/suppliers/:supplierId/orders/history',
        element: <OrdersHistory />,
      },
      {
        path: '/suppliers/:supplierId/orders/tracking',
        element: <OrdersTracking />,
      },

      // ================= Invoices =================
      {
        path: '/suppliers/:supplierId/invoices/list',
        element: <InvoicesList />,
      },
      {
        path: '/suppliers/:supplierId/invoices/payments',
        element: <InvoicesPayments />,
      },

      // ================= Returns =================
      {
        path: '/suppliers/:supplierId/returns/list',
        element: <ReturnsList />,
      },
      {
        path: '/suppliers/:supplierId/returns/damaged',
        element: <ReturnsDamaged />,
      },

      // ================= Support & Contract =================
      {
        path: '/suppliers/:supplierId/support',
        element: <Support />,
      },
      {
        path: '/suppliers/:supplierId/contract',
        element: <Contract />,
      },

      // ================= Profile =================
      {
        path: '/suppliers/:supplierId/profile',
        element: <Profile />,
      },

      // ================= Analytics & Reports =================
      {
        path: '/suppliers/:supplierId/analytics/sales',
        element: <SalesReports />,
      },
      {
        path: '/suppliers/:supplierId/analytics/inventory',
        element: <InventoryReports />,
      },
      {
        path: '/suppliers/:supplierId/analytics/products',
        element: <ProductsReports />,
      },
      {
        path: '/suppliers/:supplierId/analytics/customers',
        element: <CustomerReports />,
      },
      {
        path: '/suppliers/:supplierId/analytics/performance',
        element: <PerformanceReports />,
      },

      // ================= Advanced Product Management =================
      {
        path: '/suppliers/:supplierId/catalog/categories-manager',
        element: <CategoriesManager />,
      },
      {
        path: '/suppliers/:supplierId/catalog/brands',
        element: <BrandsManager />,
      },

      // ================= Customer Relations =================
      {
        path: '/suppliers/:supplierId/customers',
        element: <Customers />,
      },
    ],
  },
];

export const suppliersRoutes = SuppliersRouter;
