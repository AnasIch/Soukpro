import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import { LoadingSpinner } from 'components/ui';
import { adminArea } from 'data/adminNavigation';
import { INFO_PAGES } from 'data/infoPages';
import { merchantArea } from 'data/merchantNavigation';
import { supplierArea } from 'data/supplierNavigation';
import { AuthLayout } from 'layouts/AuthLayout';
import { MainLayout } from 'layouts/MainLayout';
import CartPage from 'pages/CartPage';
import CataloguePage from 'pages/CataloguePage';
import CheckoutPage from 'pages/CheckoutPage';
import ContactPage from 'pages/ContactPage';
import CategoriesPage from 'pages/CategoriesPage';
import CategoryPage from 'pages/CategoryPage';
import HelpPage from 'pages/HelpPage';
import InfoPage from 'pages/InfoPage';
import LandingPage from 'pages/LandingPage';
import NotFoundPage from 'pages/NotFoundPage';
import OrderPlacedPage from 'pages/OrderPlacedPage';
import ProductPage from 'pages/ProductPage';
import SupplierPage from 'pages/SupplierPage';
import SuppliersPage from 'pages/SuppliersPage';
import { RequireRole } from './RequireRole';

// Loaded on demand so their charts (Recharts) and tables stay out of the
// public bundle.
const DesignSystemPreview = lazy(() =>
  import('dev/DesignSystemPreview').then((module) => ({ default: module.DesignSystemPreview }))
);

const AdminLayout = lazy(() => import('layouts/AdminLayout').then((module) => ({ default: module.AdminLayout })));
const AdminDashboardPage = lazy(() => import('pages/admin/AdminDashboardPage'));
const AreaComingSoonPage = lazy(() => import('pages/dashboard/AreaComingSoonPage'));
const SupplierDashboardPage = lazy(() => import('pages/supplier-space/SupplierDashboardPage'));
const SupplierOrdersPage = lazy(() => import('pages/supplier-space/SupplierOrdersPage'));
const SupplierProductsPage = lazy(() => import('pages/supplier-space/SupplierProductsPage'));
const SupplierMessagesPage = lazy(() => import('pages/supplier-space/SupplierMessagesPage'));
const SupplierStatisticsPage = lazy(() => import('pages/supplier-space/SupplierStatisticsPage'));
const SupplierCompanyPage = lazy(() => import('pages/supplier-space/SupplierCompanyPage'));
const SupplierSettingsPage = lazy(() => import('pages/supplier-space/SupplierSettingsPage'));
const SupplierLayout = lazy(() => import('layouts/SupplierLayout').then((module) => ({ default: module.SupplierLayout })));
const MerchantLayout = lazy(() => import('layouts/MerchantLayout').then((module) => ({ default: module.MerchantLayout })));
const MerchantDashboardPage = lazy(() => import('pages/merchant-space/MerchantDashboardPage'));
const MerchantOrdersPage = lazy(() => import('pages/merchant-space/MerchantOrdersPage'));
const MerchantMessagesPage = lazy(() => import('pages/merchant-space/MerchantMessagesPage'));
const MerchantSettingsPage = lazy(() => import('pages/merchant-space/MerchantSettingsPage'));
const AdminUsersPage = lazy(() => import('pages/admin/AdminUsersPage'));
const AdminSuppliersPage = lazy(() => import('pages/admin/AdminSuppliersPage'));
const AdminCategoriesPage = lazy(() => import('pages/admin/AdminCategoriesPage'));
const AdminProductsPage = lazy(() => import('pages/admin/AdminProductsPage'));
const AdminOrdersPage = lazy(() => import('pages/admin/AdminOrdersPage'));
const AdminStatisticsPage = lazy(() => import('pages/admin/AdminStatisticsPage'));
const AdminSettingsPage = lazy(() => import('pages/admin/AdminSettingsPage'));

const routeFallback = (
  <div className="flex min-h-screen items-center justify-center">
    <LoadingSpinner size="lg" />
  </div>
);

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<LandingPage />} />
        <Route path="catalogue" element={<CataloguePage />} />
        <Route path="categories" element={<CategoriesPage />} />
        <Route path="categories/:slug" element={<CategoryPage />} />
        <Route path="products/:id" element={<ProductPage />} />
        <Route path="fournisseurs" element={<SuppliersPage />} />
        <Route path="fournisseurs/:id" element={<SupplierPage />} />
        <Route path="panier" element={<CartPage />} />
        {/* Ordering: merchants only (a visitor signs in, then comes back here). */}
        <Route element={<RequireRole role="commercant" />}>
          <Route path="panier/commande" element={<CheckoutPage />} />
          <Route path="panier/commande-envoyee" element={<OrderPlacedPage />} />
        </Route>
        <Route path="aide" element={<HelpPage />} />
        <Route path="contact" element={<ContactPage />} />
        {Object.entries(INFO_PAGES).map(([slug, page]) => (
          <Route key={slug} path={page.path.slice(1)} element={<InfoPage key={slug} slug={slug} />} />
        ))}
        {/* Unknown addresses */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
      {/* Authentication: one shell for every auth URL, so screens animate
          into each other instead of remounting (see layouts/AuthLayout.jsx).
          The layout renders the screen itself, so the leaves render nothing. */}
      <Route element={<AuthLayout />}>
        <Route path="connexion" element={null} />
        <Route path="inscription" element={null} />
        <Route path="mot-de-passe-oublie" element={null} />
      </Route>
      {/* Administration: admins only, loaded on demand (charts, tables). */}
      <Route
        path="/admin"
        element={
          <RequireRole role="admin">
            <Suspense fallback={routeFallback}>
              <AdminLayout />
            </Suspense>
          </RequireRole>
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="utilisateurs" element={<AdminUsersPage />} />
        <Route path="fournisseurs" element={<AdminSuppliersPage />} />
        <Route path="categories" element={<AdminCategoriesPage />} />
        <Route path="produits" element={<AdminProductsPage />} />
        <Route path="commandes" element={<AdminOrdersPage />} />
        <Route path="statistiques" element={<AdminStatisticsPage />} />
        <Route path="parametres" element={<AdminSettingsPage />} />
        <Route path="*" element={<AreaComingSoonPage area={adminArea} />} />
      </Route>
      {/* Supplier space: suppliers only, same shell as the administration. */}
      <Route
        path={supplierArea.home}
        element={
          <RequireRole role="fournisseur">
            <Suspense fallback={routeFallback}>
              <SupplierLayout />
            </Suspense>
          </RequireRole>
        }
      >
        <Route index element={<SupplierDashboardPage />} />
        <Route path="commandes" element={<SupplierOrdersPage />} />
        <Route path="produits" element={<SupplierProductsPage />} />
        <Route path="messages" element={<SupplierMessagesPage />} />
        <Route path="statistiques" element={<SupplierStatisticsPage />} />
        <Route path="entreprise" element={<SupplierCompanyPage />} />
        <Route path="parametres" element={<SupplierSettingsPage />} />
        <Route path="*" element={<AreaComingSoonPage area={supplierArea} />} />
      </Route>
      {/* Merchant space: merchants only, same shell. */}
      <Route
        path={merchantArea.home}
        element={
          <RequireRole role="commercant">
            <Suspense fallback={routeFallback}>
              <MerchantLayout />
            </Suspense>
          </RequireRole>
        }
      >
        <Route index element={<MerchantDashboardPage />} />
        <Route path="commandes" element={<MerchantOrdersPage />} />
        <Route path="messages" element={<MerchantMessagesPage />} />
        <Route path="parametres" element={<MerchantSettingsPage />} />
        <Route path="*" element={<AreaComingSoonPage area={merchantArea} />} />
      </Route>
      {/* Development-only UI kit preview */}
      <Route
        path="/design-system"
        element={
          <Suspense fallback={routeFallback}>
            <DesignSystemPreview />
          </Suspense>
        }
      />
    </Routes>
  );
}
