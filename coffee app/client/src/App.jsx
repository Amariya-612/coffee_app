import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { WishlistProvider } from './context/WishlistContext';
import { AppLayout } from './components/layout/AppLayout';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { PageLoader } from './components/common/Loader';

const SplashPage = lazy(() =>
  import('./pages/Splash/SplashPage').then((m) => ({ default: m.SplashPage }))
);
const HomePage = lazy(() =>
  import('./pages/Home/HomePage').then((m) => ({ default: m.HomePage }))
);
const ExplorePage = lazy(() =>
  import('./pages/Explore/ExplorePage').then((m) => ({ default: m.ExplorePage }))
);
const ProductDetailsPage = lazy(() =>
  import('./pages/ProductDetails/ProductDetailsPage').then((m) => ({
    default: m.ProductDetailsPage,
  }))
);
const CartPage = lazy(() =>
  import('./pages/Cart/CartPage').then((m) => ({ default: m.CartPage }))
);
const CheckoutPage = lazy(() =>
  import('./pages/Checkout/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const TrackingPage = lazy(() =>
  import('./pages/Tracking/TrackingPage').then((m) => ({ default: m.TrackingPage }))
);
const ProfilePage = lazy(() =>
  import('./pages/Profile/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);
const LoginPage = lazy(() =>
  import('./pages/Auth/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const RegisterPage = lazy(() =>
  import('./pages/Auth/RegisterPage').then((m) => ({ default: m.RegisterPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/Admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);

export function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <Suspense fallback={<PageLoader />}>
                <Routes>
                  {/* Full-screen standalone screens */}
                  <Route path="/" element={<Navigate to="/splash" replace />} />
                  <Route path="/splash" element={<SplashPage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />

                  {/* Main Marketplace Shell */}
                  <Route element={<AppLayout />}>
                    <Route path="/home" element={<HomePage />} />
                    <Route path="/explore" element={<ExplorePage />} />
                    <Route path="/products/:id" element={<ProductDetailsPage />} />
                    <Route path="/cart" element={<CartPage />} />
                    <Route
                      path="/checkout"
                      element={
                        <ProtectedRoute>
                          <CheckoutPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route path="/tracking" element={<TrackingPage />} />
                    <Route path="/tracking/:orderNumber" element={<TrackingPage />} />
                    <Route
                      path="/profile"
                      element={
                        <ProtectedRoute>
                          <ProfilePage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/admin"
                      element={
                        <ProtectedRoute requireAdmin>
                          <AdminDashboardPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route path="*" element={<NotFoundPage />} />
                  </Route>
                </Routes>
              </Suspense>
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
