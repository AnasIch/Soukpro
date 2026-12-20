import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from 'context/AuthContext';
import { CartProvider } from 'context/CartContext';
import { ToastProvider } from 'context/ToastContext';
import { catalogueProducts, categoriesWithCounts, suppliersWithCounts } from 'data/selectors';
import { AppRoutes } from './AppRoutes';

const renderAt = async (path) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <AuthProvider>
            <CartProvider>
              <AppRoutes />
            </CartProvider>
          </AuthProvider>
        </ToastProvider>
      </MotionConfig>
    </MemoryRouter>
  );
  await act(() => Promise.resolve());
};

test('navbar navigates between the separate pages', async () => {
  await renderAt('/');
  const nav = () => screen.getByRole('navigation', { name: 'Navigation principale' });

  fireEvent.click(within(nav()).getByRole('link', { name: 'Catalogue' }));
  await act(() => Promise.resolve());
  expect(screen.getByRole('heading', { level: 1, name: 'Catalogue' })).toBeInTheDocument();
  expect(within(nav()).getByRole('link', { name: 'Catalogue' })).toHaveAttribute('aria-current', 'page');

  fireEvent.click(within(nav()).getByRole('link', { name: 'Catégories' }));
  await act(() => Promise.resolve());
  expect(screen.getByRole('heading', { level: 1, name: 'Toutes les catégories' })).toBeInTheDocument();

  fireEvent.click(within(nav()).getByRole('link', { name: 'Fournisseurs' }));
  await act(() => Promise.resolve());
  expect(screen.getByRole('heading', { level: 1, name: 'Annuaire des fournisseurs' })).toBeInTheDocument();
});

test('categories page lists every category with its product count', async () => {
  await renderAt('/categories');
  expect(screen.getAllByRole('article')).toHaveLength(categoriesWithCounts.length);
  const drinks = categoriesWithCounts.find((category) => category.slug === 'boissons');
  const card = screen.getAllByRole('article').find((article) => within(article).queryByRole('link', { name: drinks.name }));
  expect(card).toHaveTextContent(`${drinks.productCount} produits disponibles`);

  fireEvent.click(screen.getByRole('link', { name: drinks.name }));
  await act(() => Promise.resolve());
  expect(screen.getByRole('heading', { level: 1, name: 'Boissons' })).toBeInTheDocument();
});

test('category page shows only its products, without the category filter', async () => {
  await renderAt('/categories/boissons');
  const count = catalogueProducts.filter((product) => product.category === 'boissons').length;
  expect(screen.getByRole('heading', { level: 2, name: `${count} produits` })).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /^Catégories/ })).not.toBeInTheDocument();
  const breadcrumb = screen.getByRole('navigation', { name: "Fil d'Ariane" });
  expect(within(breadcrumb).getByRole('link', { name: 'Catégories' })).toHaveAttribute('href', '/categories');
});

test('unknown category shows a not-found page', async () => {
  await renderAt('/categories/nope');
  expect(screen.getByRole('heading', { level: 1, name: 'Catégorie introuvable' })).toBeInTheDocument();
});

test('unknown supplier shows a not-found page', async () => {
  await renderAt('/fournisseurs/nope');
  expect(screen.getByRole('heading', { level: 1, name: 'Fournisseur introuvable' })).toBeInTheDocument();
});

test('product page: tiers, quantity from the minimum order, add to cart, supplier link', async () => {
  await renderAt('/products/huile-olive-extra-vierge-5l');
  expect(screen.getByRole('heading', { level: 1, name: /Huile d'olive extra vierge/ })).toBeInTheDocument();
  expect(screen.getByRole('table', { name: 'Prix dégressifs' })).toBeInTheDocument();

  const quantity = screen.getByRole('spinbutton', { name: 'Quantité' });
  expect(quantity).toHaveValue(10);
  expect(screen.getByRole('button', { name: 'Diminuer la quantité' })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Augmenter la quantité' }));
  expect(quantity).toHaveValue(11);

  fireEvent.click(screen.getByRole('button', { name: 'Ajouter au panier' }));
  expect(screen.getByRole('link', { name: 'Panier, 1 produit' })).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('11 bidons');

  expect(screen.getByRole('link', { name: 'Huilerie Zitoun' })).toHaveAttribute('href', '/fournisseurs/huilerie-zitoun');
  expect(screen.getByRole('heading', { level: 2, name: 'Produits similaires' })).toBeInTheDocument();
});

test('out-of-stock product cannot be ordered', async () => {
  await renderAt('/products/farine-ble-tendre-25kg');
  expect(screen.getByRole('button', { name: 'Produit en rupture de stock' })).toBeDisabled();
});

test('unknown product shows a not-found page', async () => {
  await renderAt('/products/nope');
  expect(screen.getByRole('heading', { level: 1, name: 'Produit introuvable' })).toBeInTheDocument();
});

test('suppliers directory filters by search, region and verification', async () => {
  await renderAt('/fournisseurs');
  expect(screen.getAllByRole('article')).toHaveLength(suppliersWithCounts.length);

  fireEvent.change(screen.getByRole('combobox', { name: 'Région' }), { target: { value: 'Souss-Massa' } });
  expect(screen.getAllByRole('article')).toHaveLength(
    suppliersWithCounts.filter((supplier) => supplier.region === 'Souss-Massa').length
  );

  fireEvent.click(screen.getByRole('checkbox', { name: 'Vérifiés uniquement' }));
  expect(screen.getAllByRole('article')).toHaveLength(
    suppliersWithCounts.filter((supplier) => supplier.region === 'Souss-Massa' && supplier.verified).length
  );

  fireEvent.change(screen.getByRole('searchbox', { name: 'Rechercher un fournisseur' }), { target: { value: 'zzz' } });
  expect(screen.getByRole('heading', { name: 'Aucun fournisseur trouvé' })).toBeInTheDocument();
});

test('supplier profile lists its products and links back to the catalogue', async () => {
  await renderAt('/fournisseurs/comptoir-atay');
  expect(screen.getByRole('heading', { level: 1, name: 'Comptoir Atay' })).toBeInTheDocument();
  const count = catalogueProducts.filter((product) => product.supplierId === 'comptoir-atay').length;
  expect(screen.getAllByRole('article')).toHaveLength(count);
  expect(screen.getByRole('link', { name: 'Filtrer le catalogue sur ce fournisseur' })).toHaveAttribute(
    'href',
    '/catalogue?sup=comptoir-atay'
  );
});
