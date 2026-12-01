import { Navigate, Route, Routes } from 'react-router-dom';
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
import { SellerHome, SellerOrders, SellerProducts, SellerRequests, SellerReviews } from './pages/seller/SellerDashboard';
import { AdminHome, AdminProducts } from './pages/admin/AdminPages';
import { AdminOrderDetail, OrderManagement } from './pages/admin/OrderManagementPages';
import HeroSettingsPage from './pages/admin/HeroSettingsPage';
import AdminFcmSettingsPage from './pages/admin/AdminFcmSettingsPage';

const sellerLinks = [
  { to: '/seller', label: 'Overview' },
  { to: '/seller/products', label: 'Products' },
  { to: '/seller/orders', label: 'Orders' },
  { to: '/seller/requests', label: 'Enquiries' },
  { to: '/seller/reviews', label: 'Reviews' },
];

const adminLinks = [
  { to: '/admin', label: 'Overview' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/notifications', label: 'Notifications' },
  { to: '/admin/hero', label: 'Hero images' },
  { to: '/admin/products', label: 'Products' },
];

const App = () => (
  <Routes>
    <Route element={<StoreLayout />}>
      <Route path="/" element={<HomePage />} />
      <Route path="/search" element={<CatalogPage />} />
      <Route path="/category/:category" element={<CatalogPage />} />
      <Route path="/product/:id" element={<ProductPage />} />
      <Route path="/shop/:id" element={<ShopPage />} />
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/account" element={<AccountPage />} />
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
      path="/seller"
      element={
        <Protected roles={['seller', 'admin']}>
          <DashboardLayout links={sellerLinks} title="Seller dashboard" />
        </Protected>
      }
    >
      <Route index element={<SellerHome />} />
      <Route path="products" element={<SellerProducts />} />
      <Route path="orders" element={<SellerOrders />} />
      <Route path="requests" element={<SellerRequests />} />
      <Route path="reviews" element={<SellerReviews />} />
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
      <Route path="orders" element={<OrderManagement />} />
      <Route path="orders/:id" element={<AdminOrderDetail />} />
      <Route path="hero" element={<HeroSettingsPage />} />
      <Route path="notifications" element={<AdminFcmSettingsPage />} />
      <Route path="products" element={<AdminProducts />} />
    </Route>

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default App;
