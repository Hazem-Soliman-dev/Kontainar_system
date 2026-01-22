import { lazy } from 'react';
import { createBrowserRouter } from 'react-router-dom';

import Loadable from '../layouts/shared/loadable/Loadable.jsx';

/* ***Layouts**** */
const SubStoresFullLayout = Loadable(
  lazy(() => import('../layouts/sub-stores/full/FullLayout.jsx')),
);
const SubStoresBlankLayout = Loadable(
  lazy(() => import('../layouts/sub-stores/blank/BlankLayout.jsx')),
);

/* ****Pages***** */
const SubStoresDashboard = Loadable(
  lazy(() => import('../views/sub-stores/dashboard/dashboard.jsx')),
);
const SubStoresSelector = Loadable(
  lazy(() => import('../views/sub-stores/select/SubStoresSelector.jsx')),
);

// ====== INDEPENDENT SUB-STORES VIEWS ======

// Products - Display only (published products from main store)
const ProductList = Loadable(
  lazy(() => import('../views/sub-stores/catalog/products/list/ProductList.jsx')),
);

// Orders Components
const OrdersList = Loadable(lazy(() => import('../views/sub-stores/orders/list/OrdersList.jsx')));
const OrdersTracking = Loadable(
  lazy(() => import('../views/sub-stores/orders/tracking/OrdersTracking.jsx')),
);

// Analytics Components
const SalesReports = Loadable(
  lazy(() => import('../views/sub-stores/analytics/sales/SalesReports.jsx')),
);
const InventoryReports = Loadable(
  lazy(() => import('../views/sub-stores/analytics/inventory/InventoryReports.jsx')),
);
const CustomerReports = Loadable(
  lazy(() => import('../views/sub-stores/analytics/customers/CustomerReports.jsx')),
);

// Payments Component
const SubStorePayments = Loadable(lazy(() => import('../views/sub-stores/payments/Payments.jsx')));

// Store Details/Settings
const StoreDetails = Loadable(lazy(() => import('../views/sub-stores/settings/StoreDetails.jsx')));

const SubStoresRouter = [
  // Sub Stores Selection Route with BlankLayout
  {
    path: '/sub-stores',
    element: <SubStoresBlankLayout />,
    children: [
      {
        index: true,
        element: <SubStoresSelector />,
      },
      {
        path: '/sub-stores/select',
        element: <SubStoresSelector />,
      },
    ],
  },
  // Sub Stores Routes with FullLayout (after selecting a store)
  {
    path: '/sub-stores/:storeId',
    element: <SubStoresFullLayout />,
    children: [
      { index: true, element: <SubStoresDashboard /> },
      { path: '/sub-stores/:storeId/dashboard', element: <SubStoresDashboard /> },

      // ================= Products (Display Only) =================
      {
        path: '/sub-stores/:storeId/products',
        element: <ProductList />,
      },

      // ================= Orders =================
      {
        path: '/sub-stores/:storeId/orders/list',
        element: <OrdersList />,
      },
      {
        path: '/sub-stores/:storeId/orders/tracking',
        element: <OrdersTracking />,
      },

      // ================= Analytics =================
      {
        path: '/sub-stores/:storeId/analytics/sales',
        element: <SalesReports />,
      },
      {
        path: '/sub-stores/:storeId/analytics/inventory',
        element: <InventoryReports />,
      },
      {
        path: '/sub-stores/:storeId/analytics/customers',
        element: <CustomerReports />,
      },

      // ================= Payments =================
      {
        path: '/sub-stores/:storeId/payments',
        element: <SubStorePayments />,
      },

      // ================= Store Details =================
      {
        path: '/sub-stores/:storeId/settings',
        element: <StoreDetails />,
      },
    ],
  },
];

export const subStoresRoutes = SubStoresRouter;
