import { lazy } from 'react';
import { Navigate } from 'react-router-dom';

import Loadable from '../layouts/shared/loadable/Loadable.jsx';

/* ***Layouts**** */
import ShopLayout from '../layouts/shop/ShopLayout.jsx';
const CustomerLayout = Loadable(lazy(() => import('../layouts/shop/CustomerLayout.jsx')));

/* ****Pages***** */
import ShopHome from '../views/shop/Home.jsx';
import ShopProducts from '../views/shop/Products.jsx';
import ProductDetails from '../views/shop/ProductDetails.jsx';
const AboutPage = Loadable(lazy(() => import('../views/shop/About.jsx')));
const ContactPage = Loadable(lazy(() => import('../views/shop/Contact.jsx')));
const BlogPage = Loadable(lazy(() => import('../views/shop/Blog.jsx')));
const PortfolioPage = Loadable(lazy(() => import('../views/shop/Portfolio.jsx')));
const PricingPage = Loadable(lazy(() => import('../views/shop/Pricing.jsx')));
const BecomeSellerPage = Loadable(lazy(() => import('../views/shop/BecomeSeller.jsx')));
const BecomeSupplierPage = Loadable(lazy(() => import('../views/shop/BecomeSupplier.jsx')));
const PoliciesPage = Loadable(lazy(() => import('../views/shop/Policies.jsx')));
const UpcomingOffersPage = Loadable(lazy(() => import('../views/shop/UpcomingOffers.jsx')));
const FAQPage = Loadable(lazy(() => import('../views/shop/FAQ.jsx')));
const CareersPage = Loadable(lazy(() => import('../views/shop/Careers.jsx')));
const CategoriesPage = Loadable(lazy(() => import('../views/shop/Categories.jsx')));

/* ****Shopping Cart & Checkout***** */
const CartPage = Loadable(lazy(() => import('../views/shop/Cart.jsx')));
const CheckoutPage = Loadable(lazy(() => import('../views/shop/Checkout.jsx')));
const OrderConfirmationPage = Loadable(lazy(() => import('../views/shop/OrderConfirmation.jsx')));

/* ****Customer Account***** */
const MyOrders = Loadable(lazy(() => import('../views/shop/account/MyOrders.jsx')));
const OrderDetails = Loadable(lazy(() => import('../views/shop/account/OrderDetails.jsx')));
const Wishlist = Loadable(lazy(() => import('../views/shop/account/Wishlist.jsx')));
const Addresses = Loadable(lazy(() => import('../views/shop/account/Addresses.jsx')));
const ProfileSettings = Loadable(lazy(() => import('../views/shop/account/ProfileSettings.jsx')));

const ShopRouter = [
  // Public shop front on `/`
  {
    path: '/',
    element: <ShopLayout />,
    children: [
      { index: true, element: <ShopHome /> },
      { path: 'products', element: <ShopProducts /> },
      { path: 'products/:id', element: <ProductDetails /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'contact', element: <ContactPage /> },
      { path: 'blog', element: <BlogPage /> },
      { path: 'portfolio', element: <PortfolioPage /> },
      { path: 'pricing', element: <PricingPage /> },
      { path: 'become-seller', element: <BecomeSellerPage /> },
      { path: 'become-supplier', element: <BecomeSupplierPage /> },
      { path: 'policies', element: <PoliciesPage /> },
      { path: 'upcoming-offers', element: <UpcomingOffersPage /> },
      { path: 'faq', element: <FAQPage /> },
      { path: 'careers', element: <CareersPage /> },
      { path: 'categories', element: <CategoriesPage /> },
      // Shopping Cart & Checkout
      { path: 'cart', element: <CartPage /> },
      { path: 'checkout', element: <CheckoutPage /> },
      { path: 'order-confirmation/:orderId', element: <OrderConfirmationPage /> },
      // Customer Account routes (keeping sub-routes but removing /account dashboard)
      {
        path: 'account',
        element: <CustomerLayout />,
        children: [
          // Redirect /account to /admin
          { index: true, element: <Navigate to="/admin" replace /> },
          { path: 'orders', element: <MyOrders /> },
          { path: 'orders/:orderId', element: <OrderDetails /> },
          { path: 'wishlist', element: <Wishlist /> },
          { path: 'addresses', element: <Addresses /> },
          { path: 'settings', element: <ProfileSettings /> },
        ],
      },
    ],
  },
];

export const shopRoutes = ShopRouter;
