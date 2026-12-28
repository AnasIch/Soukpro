import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { MainLayout } from 'layouts/MainLayout';
import { AuthProvider } from 'context/AuthContext';
import { CartProvider } from 'context/CartContext';
import { ToastProvider } from 'context/ToastContext';
import { landingCategories } from 'data/landing';
import { getCatalogue } from 'services/catalogueService';
import { getDb } from 'services/mock/db';
import { clearSession, saveSession } from 'services/session';
import LandingPage from './LandingPage';

const { featuredProducts, recommendedSuppliers } = getCatalogue();

function CurrentPath() {
  const location = useLocation();
  return <p data-testid="path">{location.pathname + location.search}</p>;
}

// Renders like App.js (same providers), then lets scroll-reveal observers
// and counters settle.
const renderLanding = async () => {
  render(
    <MemoryRouter initialEntries={['/']}>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <AuthProvider>
            <CartProvider>
              <Routes>
                <Route element={<MainLayout />}>
                  <Route index element={<LandingPage />} />
                  <Route path="*" element={<CurrentPath />} />
                </Route>
              </Routes>
            </CartProvider>
          </AuthProvider>
        </ToastProvider>
      </MotionConfig>
    </MemoryRouter>
  );
  await act(() => Promise.resolve());
};

test('renders every section in order', async () => {
  await renderLanding();
  const headings = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
  const expected = [
    /Nos catégories/,
    /Fournisseurs en vedette/,
    /offres de gros/,
    /3 étapes/,
    /en chiffres/,
    /Achetez plus malin/,
    /Développez vos ventes/,
    /Rejoignez les professionnels/,
  ];
  const positions = expected.map((pattern) => headings.findIndex((text) => pattern.test(text)));
  expect(positions.every((p) => p >= 0)).toBe(true);
  expect([...positions].sort((a, b) => a - b)).toEqual(positions);
  expect(screen.getByRole('contentinfo')).toBeInTheDocument();
});

test('shows the seven sectors, linked to their categories', async () => {
  await renderLanding();
  const section = screen.getByRole('region', { name: 'Nos catégories' });
  expect(within(section).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(
    landingCategories.map((sector) => sector.name)
  );
  landingCategories.forEach((sector) =>
    expect(within(section).getByRole('link', { name: sector.name })).toHaveAttribute('href', `/categories/${sector.slug}`)
  );
  expect(within(section).getByRole('link', { name: 'Voir toutes les catégories' })).toHaveAttribute('href', '/categories');
});

test('featured suppliers come from the catalogue and link to their profile', async () => {
  await renderLanding();
  const section = screen.getByRole('region', { name: 'Fournisseurs en vedette' });
  expect(within(section).getAllByRole('article')).toHaveLength(recommendedSuppliers.length);
  recommendedSuppliers.forEach((supplier) => {
    expect(within(section).getByRole('link', { name: supplier.name })).toHaveAttribute('href', `/fournisseurs/${supplier.id}`);
  });
});

test('previews eight featured products, with a link to the catalogue', async () => {
  await renderLanding();
  const section = screen.getByRole('region', { name: /offres de gros/ });
  expect(featuredProducts).toHaveLength(8);
  expect(within(section).getAllByRole('article')).toHaveLength(8);
  expect(within(section).getAllByText(/MAD/).length).toBeGreaterThanOrEqual(8);
  expect(within(section).getByRole('link', { name: 'Voir tous les produits' })).toHaveAttribute('href', '/catalogue');
});

test('adding a product updates the cart and shows a toast', async () => {
  await renderLanding();
  expect(screen.getByRole('link', { name: 'Panier, vide' })).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Ajouter Veste simili cuir/ }));
  expect(screen.getByRole('link', { name: 'Panier, 1 produit' })).toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Ajouté au panier');
});

test('out-of-stock products cannot be added', async () => {
  await renderLanding();
  expect(screen.getByRole('button', { name: /Fauteuil scandinave.*indisponible/ })).toBeDisabled();
});

test('product details link to /products/:id', async () => {
  await renderLanding();
  const section = screen.getByRole('region', { name: /offres de gros/ });
  expect(within(section).getByRole('link', { name: /Voir les détails de Tapis traditionnel/ })).toHaveAttribute(
    'href',
    '/products/tapis-traditionnel-160x230'
  );
});

test('hero search goes to the catalogue with the query', async () => {
  await renderLanding();
  const hero = screen.getByRole('region', { name: /Votre plateforme B2B/ });
  fireEvent.change(within(hero).getByRole('searchbox'), { target: { value: 'thé vert' } });
  fireEvent.click(within(hero).getByRole('button', { name: 'Rechercher' }));
  expect(screen.getByTestId('path')).toHaveTextContent('/catalogue?q=th%C3%A9%20vert');
});

test('hero buttons lead to the catalogue and suppliers, registration buttons to the right profiles', async () => {
  await renderLanding();
  const hero = screen.getByRole('region', { name: /Votre plateforme B2B/ });
  expect(within(hero).getByRole('link', { name: 'Explorer les produits' })).toHaveAttribute('href', '/catalogue');
  expect(within(hero).getByRole('link', { name: 'Voir nos fournisseurs' })).toHaveAttribute('href', '/fournisseurs');
  const cta = screen.getByRole('region', { name: /Rejoignez les professionnels/ });
  expect(within(cta).getByRole('link', { name: 'Créer un compte commerçant' })).toHaveAttribute(
    'href',
    '/inscription?profil=commercant'
  );
  expect(within(cta).getByRole('link', { name: 'Devenir fournisseur' })).toHaveAttribute(
    'href',
    '/inscription?profil=fournisseur'
  );
});

test('navbar links go to the separate pages', async () => {
  await renderLanding();
  const nav = screen.getByRole('navigation', { name: 'Navigation principale' });
  expect(within(nav).getByRole('link', { name: 'Accueil' })).toHaveAttribute('aria-current', 'page');
  expect(within(nav).getByRole('link', { name: 'Catalogue' })).toHaveAttribute('href', '/catalogue');
  expect(within(nav).getByRole('link', { name: 'Catégories' })).toHaveAttribute('href', '/categories');
  expect(within(nav).getByRole('link', { name: 'Fournisseurs' })).toHaveAttribute('href', '/fournisseurs');
});

test('mobile menu toggles', async () => {
  await renderLanding();
  const toggle = screen.getByRole('button', { name: 'Ouvrir le menu' });
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute('aria-expanded', 'true');
  expect(screen.getByRole('navigation', { name: 'Navigation mobile' })).toBeInTheDocument();
});

describe('signed in', () => {
  afterEach(clearSession);

  test('a merchant is welcomed back with its orders, without the sign-up pitches', async () => {
    const { password, ...merchant } = getDb().users.find((user) => user.id === 'u-m-01');
    saveSession({ user: merchant }, true);
    await renderLanding();
    expect(await screen.findByRole('heading', { name: 'Bon retour, Yassine' })).toBeInTheDocument();
    expect(await screen.findByText(/commandes? en cours/)).toBeInTheDocument();
    const hero = screen.getByRole('region', { name: /Votre plateforme B2B/ });
    expect(within(hero).getByRole('link', { name: 'Espace commerçant' })).toHaveAttribute('href', '/espace-commercant');
    expect(within(hero).queryByRole('link', { name: 'Créer un compte commerçant' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /Rejoignez les professionnels/ })).not.toBeInTheDocument();
  });
});
