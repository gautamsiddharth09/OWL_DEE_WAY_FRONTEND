import { useLayoutEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import StoreLayout from './layouts/StoreLayout';
import DashboardLayout from './layouts/DashboardLayout';
import Protected from './components/Protected';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import LoginPage from './pages/LoginPage';
import AccountPage from './pages/AccountPage';
import OrdersPage from './pages/OrdersPage';
import OrderDetailPage from './pages/OrderDetailPage';
import WishlistPage from './pages/WishlistPage';
import ShopPage from './pages/ShopPage';
import CustomRequestPage from './pages/CustomRequestPage';
import {
  AboutPage,
  ContactPage,
  PrivacyPage,
  SupportPage,
  TermsPage,
} from './pages/StaticPages';
import CustomerHome from './pages/customer/CustomerDashboard';
import { AdminHome, AdminProducts } from './pages/admin/AdminPages';
import { AdminOrderDetail, OrderManagement } from './pages/admin/OrderManagementPages';
import HeroSettingsPage from './pages/admin/HeroSettingsPage';
import AdminFcmSettingsPage from './pages/admin/AdminFcmSettingsPage';
import AdminNotificationsPage from './pages/admin/AdminNotificationsPage';
import AdminSupportPage from './pages/admin/AdminSupportPage';
import AdminCustomersPage from './pages/admin/AdminCustomersPage';
import { AdminForgotPasswordPage, AdminLoginPage, AdminResetPasswordPage } from './pages/AdminAuthPages';
import WhatsAppChat from './components/WhatsAppChat';
import { WhatsAppChatProvider } from './contexts/WhatsAppChatContext';
import AuthInitializer from './components/AuthInitializer';

const customerLinks = [
  { to: '/customer', label: 'Overview' },
  { to: '/customer/orders', label: 'My orders' },
  { to: '/customer/wishlist', label: 'Wishlist' },
];

const adminLinks = [
  { to: '/admin/dashboard', label: 'Overview' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/support', label: 'Support' },
  { to: '/admin/customers', label: 'Customers' },
  { to: '/admin/notifications', label: 'Notifications' },
  { to: '/admin/hero', label: 'Hero images' },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/push-settings', label: 'Push settings' },
];

const RouteScroll = () => {
  const { pathname, hash } = useLocation();

  useLayoutEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
      return undefined;
    }

    const targetId = hash.slice(1);
    let observer;
    let timeoutId;
    const scrollToTarget = () => {
      const target = document.getElementById(targetId);
      if (!target) return false;
      target.scrollIntoView({ block: 'start', behavior: 'smooth' });
      observer?.disconnect();
      if (timeoutId) window.clearTimeout(timeoutId);
      return true;
    };

    if (!scrollToTarget()) {
      observer = new MutationObserver(scrollToTarget);
      observer.observe(document.body, { childList: true, subtree: true });
      timeoutId = window.setTimeout(() => observer.disconnect(), 5000);
    }

    return () => {
      observer?.disconnect();
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, [pathname, hash]);

  return null;
};

const App = () => (
  <WhatsAppChatProvider>
    <RouteScroll />
    <AuthInitializer />
    <Routes>
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin/forgot-password" element={<AdminForgotPasswordPage />} />
      <Route path="/admin/reset-password" element={<AdminResetPasswordPage />} />
      <Route element={<StoreLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/search" element={<CatalogPage />} />
        <Route path="/category/:category" element={<CatalogPage />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/shop/:id" element={<ShopPage />} />
        <Route path="/cart" element={<CartPage />} />
        <Route path="/checkout" element={<Protected><CheckoutPage /></Protected>} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<Navigate to="/login" replace />} />
        <Route
          path="/account"
          element={<Protected><AccountPage /></Protected>}
        />
        <Route
          path="/orders"
          element={
            <Protected>
              <OrdersPage />
            </Protected>
          }
        />
        <Route
          path="/orders/:id"
          element={
            <Protected>
              <OrderDetailPage />
            </Protected>
          }
        />
        <Route
          path="/wishlist"
          element={
            <Protected>
              <WishlistPage />
            </Protected>
          }
        />
        <Route
          path="/requests"
          element={
            <Protected>
              <CustomRequestPage />
            </Protected>
          }
        />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
      </Route>

      <Route
        path="/customer"
        element={
          <Protected roles={['customer']}>
            <DashboardLayout links={customerLinks} title="User dashboard" />
          </Protected>
        }
      >
        <Route index element={<CustomerHome />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="wishlist" element={<WishlistPage />} />
      </Route>

      <Route
        path="/admin"
        element={
          <Protected roles={['admin']}>
            <DashboardLayout links={adminLinks} title="Admin dashboard" />
          </Protected>
        }
      >
        <Route index element={<AdminHome />} />
        <Route path="dashboard" element={<AdminHome />} />
        <Route path="orders" element={<OrderManagement />} />
        <Route path="orders/:id" element={<AdminOrderDetail />} />
        <Route path="hero" element={<HeroSettingsPage />} />
        <Route path="notifications" element={<AdminNotificationsPage />} />
        <Route path="support" element={<AdminSupportPage />} />
        <Route path="customers" element={<AdminCustomersPage />} />
        <Route path="push-settings" element={<AdminFcmSettingsPage />} />
        <Route path="products" element={<AdminProducts />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    <WhatsAppChat />
  </WhatsAppChatProvider>
);

export default App;
