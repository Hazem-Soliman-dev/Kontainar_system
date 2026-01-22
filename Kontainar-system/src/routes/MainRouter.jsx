import { lazy } from 'react';
import { createBrowserRouter, ScrollRestoration, Outlet } from 'react-router-dom';
import Loadable from '../layouts/shared/loadable/Loadable.jsx';

import { SystemRoutes } from './SystemRouter.jsx';
import { suppliersRoutes } from './SuppliersRouter.jsx';
import { mainStoreRoutes } from './MainStoreRouter.jsx';
import { subStoresRoutes } from './SubStoresRouter.jsx';
import { shopRoutes } from './ShopRouter.jsx';

/* ***Layouts**** */
const BlankLayout = Loadable(lazy(() => import('../layouts/shared/BlankLayout.jsx')));

/* ***Protected Route**** */
const ProtectedRoute = Loadable(lazy(() => import('../components/shared/ProtectedRoute.jsx')));

// Platform Selector (لوحة إدارة المنصات / ERP)
const PlatformSelector = Loadable(lazy(() => import('../views/PlatformSelector.jsx')));

// Authentication
const Login = Loadable(lazy(() => import('../views/authentication/auth1/Login.jsx')));
const Login2 = Loadable(lazy(() => import('../views/authentication/auth2/Login2.jsx')));
const Register = Loadable(lazy(() => import('../views/authentication/auth1/Register.jsx')));
const Register2 = Loadable(lazy(() => import('../views/authentication/auth2/Register2.jsx')));
const ForgotPassword = Loadable(
  lazy(() => import('../views/authentication/auth1/ForgotPassword.jsx')),
);
const ForgotPassword2 = Loadable(
  lazy(() => import('../views/authentication/auth2/ForgotPassword2.jsx')),
);
const TwoSteps = Loadable(lazy(() => import('../views/authentication/auth1/TwoSteps.jsx')));
const TwoSteps2 = Loadable(lazy(() => import('../views/authentication/auth2/TwoSteps2.jsx')));
const SSOCallback = Loadable(lazy(() => import('../views/authentication/SSOCallback.jsx')));
const Error = Loadable(lazy(() => import('../views/authentication/Error.jsx')));
const Maintenance = Loadable(lazy(() => import('../views/authentication/Maintenance.jsx')));

const RootLayout = () => {
  // Import inside component to avoid top-level side effects if needed,
  // or better yet, assume ScrollRestoration and Outlet are imported from react-router-dom
  // We need to add the import to the top of the file as well.
  return (
    <>
      <ScrollRestoration />
      <Outlet />
    </>
  );
};

const MainRouter = [
  {
    element: <RootLayout />,
    children: [
      // Shop routes (default - opens on root)
      ...shopRoutes,

      // Admin platforms selector on `/admin` (protected - redirects to login if not authenticated)
      // super_admin and admin can access
      {
        path: '/admin',
        element: <ProtectedRoute requiredRole="admin" />,
        children: [
          {
            element: <BlankLayout />,
            children: [{ index: true, element: <PlatformSelector /> }],
          },
        ],
      },

      // Authentication routes
      {
        path: '/auth',
        element: <BlankLayout />,
        children: [
          { path: 'login', element: <Login /> },
          { path: 'login2', element: <Login2 /> },
          { path: 'register', element: <Register /> },
          { path: 'register2', element: <Register2 /> },
          { path: 'forgot-password', element: <ForgotPassword /> },
          { path: 'forgot-password2', element: <ForgotPassword2 /> },
          { path: 'two-steps', element: <TwoSteps /> },
          { path: 'two-steps2', element: <TwoSteps2 /> },
          { path: 'sso', element: <SSOCallback /> },
          { path: 'error', element: <Error /> },
          { path: 'maintenance', element: <Maintenance /> },
        ],
      },

      // System routes
      ...SystemRoutes,

      // Suppliers routes
      ...suppliersRoutes,

      // Main Store routes
      ...mainStoreRoutes,

      // Sub Stores routes
      ...subStoresRoutes,

      // Catch-all route (must be last)
      {
        path: '*',
        element: <Error />,
      },
    ],
  },
];

const mainRouter = createBrowserRouter(MainRouter);
export default mainRouter;
