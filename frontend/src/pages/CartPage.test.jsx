import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from 'context/AuthContext';
import { CART_KEY, CartProvider } from 'context/CartContext';
import { ToastProvider } from 'context/ToastContext';
import { AppRoutes } from 'routes/AppRoutes';
import { getDb, resetDb, updateDb } from 'services/mock/db';
import { clearSession, saveSession } from 'services/session';

jest.setTimeout(20000);
const SLOW = { timeout: 8000 };
const MERCHANT_ID = 'u-m-01';

const supplierOf = (product) => getDb().suppliers.find((item) => item.id === product.supplierId);
const orderable = () =>
  getDb().products.filter((product) => product.status === 'PUBLISHED' && product.stock !== 'out' && supplierOf(product)?.status === 'APPROVED');
const twoSuppliers = () => {
  const [first] = orderable();
  const second = orderable().find((product) => product.supplierId !== first.supplierId);
  return [first, second];
};
const fillCart = (products) =>
  window.localStorage.setItem(CART_KEY, JSON.stringify(Object.fromEntries(products.map((product) => [product.id, product.minQuantity]))));
const signInMerchant = () => {
  const user = getDb().users.find((candidate) => candidate.id === MERCHANT_ID);
  const { password, ...rest } = user;
  saveSession({ user: rest }, true);
};
const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <AppRoutes />
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

beforeEach(() => {
  resetDb(new Date());
  window.localStorage.removeItem(CART_KEY);
});
afterEach(clearSession);

test('an empty cart sends to the catalogue', async () => {
  renderAt('/panier');
  expect(await screen.findByText('Votre panier est vide')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Voir le catalogue' })).toHaveAttribute('href', '/catalogue');
});

test('a visitor sees the cart grouped by supplier and is asked to sign in', async () => {
  const [first, second] = twoSuppliers();
  fillCart([first, second]);
  renderAt('/panier');
  expect(await screen.findByRole('heading', { name: supplierOf(first).name })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: supplierOf(second).name })).toBeInTheDocument();
  expect(screen.getByText(/donnera 2 commandes, une par fournisseur/)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Se connecter pour commander' })).toHaveAttribute('href', '/connexion');
});

test('flags a product that is no longer on sale and lets the merchant remove it', async () => {
  const [first, second] = twoSuppliers();
  fillCart([first, second]);
  updateDb((db) => ({ ...db, products: db.products.map((product) => (product.id === second.id ? { ...product, stock: 'out' } : product)) }));
  signInMerchant();
  renderAt('/panier');
  expect(await screen.findByText('En rupture de stock chez le fournisseur.')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Passer la commande/ })).toBeDisabled();

  fireEvent.click(screen.getByRole('button', { name: `Retirer ${second.name} du panier` }));
  await waitFor(() => expect(screen.getByRole('link', { name: /Passer la commande/ })).toHaveAttribute('href', '/panier/commande'));
  expect(JSON.parse(window.localStorage.getItem(CART_KEY))).toEqual({ [first.id]: first.minQuantity });
});

test('a merchant places one order per supplier and the cart is emptied', async () => {
  const [first, second] = twoSuppliers();
  fillCart([first, second]);
  signInMerchant();
  const before = getDb().orders.length;
  renderAt('/panier/commande');

  const form = await screen.findByRole('form', { name: 'Commande' }, SLOW);
  const address = within(form).getByLabelText(/Adresse de livraison/);
  await waitFor(() => expect(address).not.toHaveValue(''));
  fireEvent.click(within(form).getByLabelText(/Virement bancaire/));
  fireEvent.change(within(form).getByLabelText(/Note pour le fournisseur/), { target: { value: 'Livraison le matin' } });
  fireEvent.click(within(form).getByRole('button', { name: /Confirmer les 2 commandes/ }));

  expect(await screen.findByRole('heading', { name: '2 commandes envoyées' }, SLOW)).toBeInTheDocument();
  const orders = getDb().orders.slice(before);
  expect(orders).toHaveLength(2);
  expect(orders.every((order) => order.merchantId === MERCHANT_ID && order.status === 'PENDING' && order.payment === 'TRANSFER' && order.note === 'Livraison le matin')).toBe(true);
  expect(screen.getByRole('link', { name: 'Suivre mes commandes' })).toHaveAttribute('href', '/espace-commercant/commandes');
  expect(JSON.parse(window.localStorage.getItem(CART_KEY))).toEqual({});
});

test('ordering needs a merchant account', async () => {
  fillCart(twoSuppliers());
  renderAt('/panier/commande');
  expect(await screen.findByRole('heading', { name: 'Bienvenue sur SoukPro' }, SLOW)).toBeInTheDocument();
});
