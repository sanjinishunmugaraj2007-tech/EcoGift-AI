import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { HamperProvider } from './context/HamperContext';
import ProtectedRoute from './components/layout/ProtectedRoute';

// Public Pages
import LandingPage from './pages/public/LandingPage';
import ExploreGiftsPage from './pages/public/ExploreGiftsPage';
import AboutPage from './pages/public/AboutPage';
import ContactPage from './pages/public/ContactPage';
import LoginPage from './pages/public/LoginPage';
import AdminLoginPage from './pages/public/AdminLoginPage';
import RegisterPage from './pages/public/RegisterPage';

// Customer Dashboard Pages
import UserOverviewPage from './pages/user/UserOverviewPage';
import CataloguePage from './pages/user/CataloguePage';
import RecommendationsPage from './pages/user/RecommendationsPage';
import HamperBuilderPage from './pages/user/HamperBuilderPage';
import QuotationsPage from './pages/user/QuotationsPage';
import OrdersPage from './pages/user/OrdersPage';
import ProfilePage from './pages/user/ProfilePage';

// Admin Dashboard Pages
import AdminOverviewPage from './pages/admin/AdminOverviewPage';
import AdminProductsPage from './pages/admin/AdminProductsPage';
import AdminCategoriesPage from './pages/admin/AdminCategoriesPage';
import AdminInventoryPage from './pages/admin/AdminInventoryPage';
import AdminCustomersPage from './pages/admin/AdminCustomersPage';
import AdminOrdersPage from './pages/admin/AdminOrdersPage';
import AdminQuotationsPage from './pages/admin/AdminQuotationsPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';

const App = () => (
  <ToastProvider>
    <AuthProvider>
      <HamperProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/explore" element={<ExploreGiftsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Customer Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <UserOverviewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/catalogue"
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <CataloguePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/recommendations"
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <RecommendationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/hamper-builder"
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <HamperBuilderPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/quotations"
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <QuotationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/orders"
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <OrdersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/profile"
              element={
                <ProtectedRoute allowedRoles={['user']}>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            {/* Admin Protected Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminOverviewPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/products"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminProductsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/categories"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminCategoriesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/inventory"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminInventoryPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/customers"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminCustomersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/orders"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminOrdersPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/quotations"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminQuotationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminReportsPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </HamperProvider>
    </AuthProvider>
  </ToastProvider>
);

export default App;
