import { act, fireEvent, render, screen, waitForElementToBeRemoved, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from 'context/AuthContext';
import { CartProvider } from 'context/CartContext';
import { ToastProvider } from 'context/ToastContext';
import { getCatalogue } from 'services/catalogueService';
import { AppRoutes } from 'routes/AppRoutes';
import { EMPTY_FILTERS, filterProducts, sortProducts } from 'utils/catalogue';

const { catalogueProducts } = getCatalogue();

// Rendering and re-filtering the full catalogue is slow under parallel test load.
jest.setTimeout(15000);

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

const expected = (patch) => filterProducts(catalogueProducts, { ...EMPTY_FILTERS, ...patch });
const resultCount = () => screen.getByRole('heading', { level: 2, name: /^\d+ produits?$/ }).textContent;
const cards = () => screen.queryAllByRole('article');
const checkbox = (name) => screen.getByRole('checkbox', { name });
const settle = () => act(() => Promise.resolve());

test('shows the catalogue layout: breadcrumb, title, count, 12 products and pagination', async () => {
  await renderAt('/catalogue');
  expect(screen.getByRole('heading', { level: 1, name: 'Catalogue' })).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: "Fil d'Ariane" })).toHaveTextContent('Accueil');
  expect(resultCount()).toBe(`${catalogueProducts.length} produits`);
  expect(cards()).toHaveLength(12);
  expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeInTheDocument();
});

test('search from the URL and from the search field', async () => {
  await renderAt('/catalogue?q=sans%20fil');
  expect(resultCount()).toBe('3 produits');
  expect(screen.getByRole('button', { name: 'Retirer le filtre « sans fil »' })).toBeInTheDocument();

  const search = screen.getByRole('searchbox', { name: 'Rechercher dans le catalogue' });
  fireEvent.change(search, { target: { value: 'cahiers' } });
  fireEvent.click(screen.getByRole('button', { name: 'Rechercher' }));
  await settle();
  expect(resultCount()).toBe('1 produit');
  expect(screen.getByRole('heading', { level: 3, name: /Cahiers 96/ })).toBeInTheDocument();
});

test('category, availability and verified filters combine', async () => {
  await renderAt('/catalogue');
  fireEvent.click(checkbox(/^Téléphonie/));
  await settle();
  expect(resultCount()).toBe(`${expected({ categories: ['telephonie-accessoires'] }).length} produits`);

  fireEvent.click(checkbox(/^En stock/));
  fireEvent.click(checkbox(/Vérifiés uniquement/));
  await settle();
  const combined = expected({ categories: ['telephonie-accessoires'], stock: ['in_stock'], verified: true });
  expect(resultCount()).toBe(`${combined.length} produits`);
  expect(cards()).toHaveLength(combined.length);

  const chips = screen.getByRole('list', { name: 'Filtres actifs' });
  expect(within(chips).getAllByRole('button')).toHaveLength(3);
});

test('supplier, brand, MOQ, location and rating filters', async () => {
  await renderAt('/catalogue');
  fireEvent.click(checkbox(/^Argania/));
  await settle();
  expect(resultCount()).toBe(`${expected({ suppliers: ['argania-cosmetiques'] }).length} produits`);

  fireEvent.click(screen.getByRole('radio', { name: /Jusqu'à 10 unités/ }));
  // Secondary groups start collapsed.
  expect(screen.queryByRole('radio', { name: /^4,5 et plus/ })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /^Note des acheteurs/ }));
  fireEvent.click(screen.getByRole('radio', { name: /^4,5 et plus/ }));
  await settle();
  const patch = { suppliers: ['argania-cosmetiques'], maxMoq: 10, minRating: 4.5 };
  expect(resultCount()).toBe(`${expected(patch).length} produits`);

  fireEvent.click(screen.getByRole('button', { name: 'Tout effacer' }));
  await settle();
  fireEvent.click(screen.getByRole('button', { name: /^Localisation du fournisseur/ }));
  fireEvent.click(screen.getByRole('radio', { name: /^Fès-Meknès/ }));
  await settle();
  // Only the region's cities are offered.
  expect(screen.queryByRole('checkbox', { name: /^Casablanca/ })).not.toBeInTheDocument();
  fireEvent.click(checkbox(/^Fès/));
  await settle();
  expect(resultCount()).toBe(`${expected({ region: 'Fès-Meknès', cities: ['Fès'] }).length} produits`);

  fireEvent.click(screen.getByRole('button', { name: /^Marque/ }));
  fireEvent.click(checkbox(/^Bab Ftouh/));
  await settle();
  expect(resultCount()).toBe(`${expected({ region: 'Fès-Meknès', cities: ['Fès'], brands: ['Bab Ftouh'] }).length} produits`);
});

test('price range applies on blur', async () => {
  await renderAt('/catalogue');
  const min = screen.getByRole('spinbutton', { name: 'Minimum' });
  const max = screen.getByRole('spinbutton', { name: 'Maximum' });
  fireEvent.change(min, { target: { value: '100' } });
  fireEvent.change(max, { target: { value: '200' } });
  fireEvent.blur(max);
  await settle();
  expect(resultCount()).toBe(`${expected({ minPrice: 100, maxPrice: 200 }).length} produits`);
  expect(screen.getByRole('button', { name: 'Retirer le filtre 100 – 200 MAD' })).toBeInTheDocument();
});

test('sorting by price and newest', async () => {
  await renderAt('/catalogue');
  const sort = screen.getByRole('combobox', { name: 'Trier par' });

  fireEvent.change(sort, { target: { value: 'price-asc' } });
  await settle();
  const ascending = sortProducts(catalogueProducts, 'price-asc');
  expect(within(cards()[0]).getByRole('heading', { name: ascending[0].name })).toBeInTheDocument();
  expect(within(cards()[11]).getByRole('heading', { name: ascending[11].name })).toBeInTheDocument();

  fireEvent.change(sort, { target: { value: 'price-desc' } });
  await settle();
  const priciest = sortProducts(catalogueProducts, 'price-desc')[0];
  expect(within(cards()[0]).getByRole('heading', { name: priciest.name })).toBeInTheDocument();

  fireEvent.change(sort, { target: { value: 'newest' } });
  await settle();
  const newest = sortProducts(catalogueProducts, 'newest')[0];
  expect(within(cards()[0]).getByRole('heading', { name: newest.name })).toBeInTheDocument();
});

test('pagination changes the page of results', async () => {
  await renderAt('/catalogue');
  const firstPage = cards()[0].textContent;
  fireEvent.click(screen.getByRole('button', { name: 'Page 2' }));
  await settle();
  expect(screen.getByText(/Affichage 13–24/)).toBeInTheDocument();
  expect(cards()[0].textContent).not.toBe(firstPage);
  expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
});

test('empty state and clearing filters', async () => {
  await renderAt('/catalogue?q=zzzz');
  expect(screen.getByRole('heading', { name: 'Aucun produit ne correspond à votre recherche' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Effacer les filtres' }));
  await settle();
  expect(resultCount()).toBe(`${catalogueProducts.length} produits`);
});

test('removing a chip removes that filter only', async () => {
  await renderAt('/catalogue?cat=telephonie-accessoires,maison-deco&verified=1');
  fireEvent.click(screen.getByRole('button', { name: 'Retirer le filtre Téléphonie & Accessoires' }));
  await settle();
  expect(resultCount()).toBe(`${expected({ categories: ['maison-deco'], verified: true }).length} produits`);
  expect(checkbox(/^Téléphonie/)).not.toBeChecked();
});

test('add to cart and open product details from the catalogue', async () => {
  await renderAt('/catalogue');
  const card = cards()[0];
  const name = within(card).getByRole('heading').textContent;
  fireEvent.click(within(card).getByRole('button', { name: `Ajouter ${name} au panier` }));
  expect(screen.getByRole('link', { name: 'Panier, 1 produit' })).toBeInTheDocument();

  fireEvent.click(within(card).getByRole('link', { name: `Voir les détails de ${name}` }));
  await settle();
  expect(screen.getByRole('heading', { level: 1, name })).toBeInTheDocument();
});

test('mobile filter sheet applies filters live and closes on "Voir N produits"', async () => {
  await renderAt('/catalogue');
  fireEvent.click(screen.getByRole('button', { name: 'Filtres' }));
  const dialog = await screen.findByRole('dialog', { name: 'Filtres' });
  fireEvent.click(within(dialog).getByRole('checkbox', { name: /^Téléphonie/ }));
  await settle();
  const count = expected({ categories: ['telephonie-accessoires'] }).length;
  expect(screen.getByRole('button', { name: 'Filtres (1)' })).toBeInTheDocument();
  fireEvent.click(within(dialog).getByRole('button', { name: `Voir ${count} produits` }));
  await waitForElementToBeRemoved(dialog); // after its exit animation
  expect(resultCount()).toBe(`${count} produits`);
});
