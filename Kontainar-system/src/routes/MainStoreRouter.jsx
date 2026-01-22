import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';

import Loadable from '../layouts/shared/loadable/Loadable.jsx';

/* ***Layouts**** */
const MainStoreFullLayout = Loadable(
  lazy(() => import('../layouts/main-store/full/FullLayout.jsx')),
);

/* ****Pages***** */
const MainStoreDashboard = Loadable(
  lazy(() => import('../views/main-store/dashboard/dashboard.jsx')),
);

// ====== MAIN STORE MANAGEMENT VIEWS ======

// Products Management
const ProductsList = Loadable(lazy(() => import('../views/main-store/products/ProductsList.jsx')));
const ProductForm = Loadable(lazy(() => import('../views/main-store/products/ProductForm.jsx')));

// Categories Management
const CategoriesList = Loadable(
  lazy(() => import('../views/main-store/categories/CategoriesList.jsx')),
);
const SubCategoriesList = Loadable(
  lazy(() => import('../views/main-store/categories/SubCategoriesList.jsx')),
);

// Customers Management
const CustomersList = Loadable(
  lazy(() => import('../views/main-store/customers/CustomersList.jsx')),
);
const CustomerGroupsList = Loadable(
  lazy(() => import('../views/main-store/customers/CustomerGroupsList.jsx')),
);

// Store Orders (Main store orders)
const StoreOrdersList = Loadable(
  lazy(() => import('../views/main-store/store-orders/OrdersList.jsx')),
);
const PendingOrdersList = Loadable(
  lazy(() => import('../views/main-store/store-orders/PendingOrdersList.jsx')),
);

// Product Publishing Component
const ProductPublishing = Loadable(
  lazy(() => import('../views/main-store/catalog/products/publishing/ProductPublishing.jsx')),
);

// Sub-store Orders Components
const SubstoreOrdersList = Loadable(
  lazy(() => import('../views/main-store/orders/list/OrdersList.jsx')),
);
const OrdersTracking = Loadable(
  lazy(() => import('../views/main-store/orders/tracking/OrdersTracking.jsx')),
);

// Analytics Components
const SalesReports = Loadable(
  lazy(() => import('../views/main-store/analytics/sales/SalesReports.jsx')),
);
const InventoryReports = Loadable(
  lazy(() => import('../views/main-store/analytics/inventory/InventoryReports.jsx')),
);
const CustomerReports = Loadable(
  lazy(() => import('../views/main-store/analytics/customers/CustomerReports.jsx')),
);

// Sub-stores Management Components
const SubstoresList = Loadable(
  lazy(() => import('../views/main-store/substores/list/SubstoresList.jsx')),
);
const SubstoresSettings = Loadable(
  lazy(() => import('../views/main-store/substores/settings/SubstoresSettings.jsx')),
);
const SubstoresApprovals = Loadable(
  lazy(() => import('../views/main-store/substores/approvals/SubstoresApprovals.jsx')),
);

const MainStoreRouter = [
  // Main Store Routes with FullLayout
  {
    path: '/main-store',
    element: <MainStoreFullLayout />,
    children: [
      { index: true, element: <MainStoreDashboard /> },
      { path: '/main-store/dashboard', element: <MainStoreDashboard /> },

      // ================= إدارة المتجر الرئيسي =================
      // Products
      { path: '/main-store/products/list', element: <ProductsList /> },
      { path: '/main-store/products/add', element: <ProductForm /> },
      { path: '/main-store/products/edit/:id', element: <ProductForm /> },

      // Categories
      { path: '/main-store/categories/main', element: <CategoriesList /> },
      { path: '/main-store/categories/sub', element: <SubCategoriesList /> },

      // Store Orders
      { path: '/main-store/store-orders/list', element: <StoreOrdersList /> },
      { path: '/main-store/store-orders/pending', element: <PendingOrdersList /> },

      // Customers
      { path: '/main-store/customers/list', element: <CustomersList /> },
      { path: '/main-store/customers/groups', element: <CustomerGroupsList /> },

      // ================= نشر المنتجات للمتاجر الفرعية =================
      {
        path: '/main-store/publishing-products',
        element: <ProductPublishing />,
      },

      // ================= إدارة المتاجر الفرعية =================
      {
        path: '/main-store/substores/list',
        element: <SubstoresList />,
      },
      {
        path: '/main-store/substores/settings',
        element: <SubstoresSettings />,
      },
      {
        path: '/main-store/substores/approvals',
        element: <SubstoresApprovals />,
      },

      // ================= طلبات المتاجر الفرعية =================
      {
        path: '/main-store/orders/list',
        element: <SubstoreOrdersList />,
      },
      {
        path: '/main-store/orders/tracking',
        element: <OrdersTracking />,
      },

      // ================= تقارير =================
      {
        path: '/main-store/analytics/sales',
        element: <SalesReports />,
      },
      {
        path: '/main-store/analytics/inventory',
        element: <InventoryReports />,
      },
      {
        path: '/main-store/analytics/customers',
        element: <CustomerReports />,
      },
    ],
  },
];

export const mainStoreRoutes = MainStoreRouter;
