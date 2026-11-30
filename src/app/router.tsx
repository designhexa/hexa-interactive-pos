import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import { CustomerLayout } from './layouts/CustomerLayout';
import { RouteFallback } from './layouts/RouteFallback';
import { RequireSession } from './layouts/RequireSession';

// Route-level code splitting: customer menu is the only eager route.
import MenuPage from '@/features/menu/MenuPage';
const WelcomePage = lazy(() => import('@/features/entry/WelcomePage'));
const TableEntryPage = lazy(() => import('@/features/entry/TableEntryPage'));
const ScanPage = lazy(() => import('@/features/entry/ScanPage'));
const ProductDetailPage = lazy(() => import('@/features/product/ProductDetailPage'));
const CartPage = lazy(() => import('@/features/cart/CartPage'));
const CheckoutPage = lazy(() => import('@/features/checkout/CheckoutPage'));
const OrderTrackingPage = lazy(() => import('@/features/orders/OrderTrackingPage'));
const StaffLayout = lazy(() => import('@/features/staff/StaffLayout'));
const OrdersBoardPage = lazy(() => import('@/features/staff/OrdersBoardPage'));
const PlannedModulePage = lazy(() => import('@/features/staff/PlannedModulePage'));

const s = (el: ReactNode) => <Suspense fallback={<RouteFallback />}>{el}</Suspense>;

export const router = createBrowserRouter([
  { path: '/', element: s(<WelcomePage />) },
  { path: '/t/:token', element: s(<TableEntryPage />) },
  { path: '/scan', element: s(<ScanPage />) },
  {
    element: <CustomerLayout />,
    children: [
      { path: '/menu', element: <MenuPage /> },
      { path: '/menu/:productId', element: s(<ProductDetailPage />) },
      { path: '/cart', element: s(<CartPage />) },
      { path: '/checkout', element: <RequireSession>{s(<CheckoutPage />)}</RequireSession> },
      { path: '/order/:orderId', element: s(<OrderTrackingPage />) },
    ],
  },
  {
    path: '/staff',
    element: s(<StaffLayout />),
    children: [
      { index: true, element: <Navigate to="orders" replace /> },
      { path: 'orders', element: s(<OrdersBoardPage />) },
      { path: ':module', element: s(<PlannedModulePage />) },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
