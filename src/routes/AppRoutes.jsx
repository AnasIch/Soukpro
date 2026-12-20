import { Route, Routes } from 'react-router-dom';
import { DesignSystemPreview } from 'dev/DesignSystemPreview';
import { AuthLayout } from 'layouts/AuthLayout';
import { MainLayout } from 'layouts/MainLayout';
import CataloguePage from 'pages/CataloguePage';
import CategoriesPage from 'pages/CategoriesPage';
import CategoryPage from 'pages/CategoryPage';
import ComingSoonPage from 'pages/ComingSoonPage';
import LandingPage from 'pages/LandingPage';
import ProductPage from 'pages/ProductPage';
import SupplierPage from 'pages/SupplierPage';
import SuppliersPage from 'pages/SuppliersPage';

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
        {/* Every page not built yet (cart, orders…) */}
        <Route path="*" element={<ComingSoonPage />} />
      </Route>
      {/* Authentication: one shell for every auth URL, so screens animate
          into each other instead of remounting (see layouts/AuthLayout.jsx). */}
      <Route element={<AuthLayout />}>
        <Route path="connexion" />
        <Route path="inscription" />
        <Route path="mot-de-passe-oublie" />
      </Route>
      {/* Development-only UI kit preview */}
      <Route path="/design-system" element={<DesignSystemPreview />} />
    </Routes>
  );
}
