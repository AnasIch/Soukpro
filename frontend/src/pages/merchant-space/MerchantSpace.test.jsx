import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from 'context/AuthContext';
import { CART_KEY, CartProvider } from 'context/CartContext';
import { ToastProvider } from 'context/ToastContext';
import { AppRoutes } from 'routes/AppRoutes';
import { DEMO_ACCOUNT, homeForRole, login } from 'services/authService';
import { getDb, resetDb } from 'services/mock/db';
import { clearSession, saveSession } from 'services/session';

jest.setTimeout(30000);
// The merchant space is lazy-loaded: the first render waits for the chunk.
const SLOW = { timeout: 8000 };
const MERCHANT_ID = 'u-m-01';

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

const signIn = async () => {
  const { user } = await login({ identifier: DEMO_ACCOUNT.email, password: DEMO_ACCOUNT.password });
  saveSession({ user }, true);
  return user;
};
const myOrders = () => getDb().orders.filter((order) => order.merchantId === MERCHANT_ID);

beforeEach(() => {
  resetDb(new Date());
  window.localStorage.removeItem(CART_KEY);
});
afterEach(clearSession);

test('the demo merchant lands on the merchant space, with its own navigation', async () => {
  const user = await signIn();
  expect(homeForRole(user.role)).toBe('/espace-commercant');
  renderAt('/espace-commercant');
  const nav = await screen.findByRole('navigation', { name: 'Espace commerçant' }, SLOW);
  for (const label of ['Tableau de bord', 'Mes commandes', 'Messages', 'Catalogue', 'Mon panier', 'Paramètres']) {
    expect(within(nav).getByRole('link', { name: new RegExp(`^${label}`) })).toBeInTheDocument();
  }
  expect(await screen.findByRole('heading', { level: 1, name: `Bonjour ${user.name.split(' ')[0]}` }, SLOW)).toBeInTheDocument();
  expect(screen.getByRole('list', { name: 'Indicateurs clés' })).toBeInTheDocument();
  expect(await screen.findByRole('table', { name: 'Commandes en cours' })).toBeInTheDocument();
});

test('the merchant space is closed to other roles', async () => {
  saveSession({ user: { id: 'u-admin', role: 'admin', name: 'Salma Idrissi', email: 'admin@soukpro.ma' } }, true);
  renderAt('/espace-commercant');
  expect(await screen.findByRole('heading', { name: 'Accès refusé' }, SLOW)).toBeInTheDocument();
  expect(screen.getByText(/réservé aux commerçants/)).toBeInTheDocument();
});

test('the merchant follows an order, sees its delivery details and cancels it while pending', async () => {
  await signIn();
  const pending = myOrders().find((order) => order.status === 'PENDING');
  renderAt(`/espace-commercant/commandes?commande=${pending.id}`);
  const sheet = await screen.findByRole('dialog', { name: `Commande ${pending.id}` }, SLOW);
  expect(within(sheet).getByText(pending.delivery.address)).toBeInTheDocument();
  expect(within(sheet).getByText(/Paiement à la livraison|Virement bancaire/)).toBeInTheDocument();

  fireEvent.click(within(sheet).getByRole('button', { name: 'Annuler la commande' }));
  const dialog = await screen.findByRole('alertdialog');
  fireEvent.change(within(dialog).getByLabelText(/Motif/), { target: { value: 'Commande en double' } });
  fireEvent.click(within(dialog).getByRole('button', { name: 'Annuler la commande' }));

  expect(await screen.findByText('Commande annulée')).toBeInTheDocument();
  const cancelled = getDb().orders.find((order) => order.id === pending.id);
  expect(cancelled).toMatchObject({ status: 'CANCELLED', cancelledBy: 'merchant' });
  expect(cancelled.history.at(-1).reason).toBe('Commande en double');
});

test('"Commander à nouveau" puts the products back in the cart', async () => {
  await signIn();
  const db = getDb();
  const onSale = (line) => {
    const product = db.products.find((item) => item.id === line.productId);
    const supplier = product && db.suppliers.find((item) => item.id === product.supplierId);
    return product?.status === 'PUBLISHED' && product.stock !== 'out' && supplier?.status === 'APPROVED';
  };
  const delivered = myOrders().find((order) => order.status === 'DELIVERED' && order.lines.some(onSale));
  renderAt(`/espace-commercant/commandes?commande=${delivered.id}`);
  const sheet = await screen.findByRole('dialog', { name: `Commande ${delivered.id}` }, SLOW);
  expect(within(sheet).queryByRole('button', { name: 'Annuler la commande' })).not.toBeInTheDocument();
  fireEvent.click(within(sheet).getByRole('button', { name: 'Commander à nouveau' }));
  expect(await screen.findByRole('heading', { level: 1, name: 'Panier' }, SLOW)).toBeInTheDocument();
  const cart = JSON.parse(window.localStorage.getItem(CART_KEY));
  expect(Object.keys(cart).length).toBeGreaterThan(0);
});

test('the merchant writes to a supplier from its order', async () => {
  await signIn();
  const order = myOrders().find((item) => item.status === 'DELIVERED');
  renderAt(`/espace-commercant/messages?commande=${order.id}`);
  const box = await screen.findByRole('textbox', { name: /message/i }, SLOW);
  fireEvent.change(box, { target: { value: 'Merci pour la livraison !' } });
  fireEvent.keyDown(box, { key: 'Enter' });
  await waitFor(() =>
    expect(getDb().conversations.find((item) => item.orderId === order.id)?.messages.at(-1)).toMatchObject({ from: 'merchant', body: 'Merci pour la livraison !' })
  );
});

test('the merchant saves its usual delivery address', async () => {
  await signIn();
  renderAt('/espace-commercant/parametres');
  const form = await screen.findByRole('form', { name: 'Adresse de livraison' }, SLOW);
  const address = within(form).getByLabelText(/^Adresse/);
  await waitFor(() => expect(address).not.toHaveValue(''));
  fireEvent.change(address, { target: { value: '8 rue Ibn Battouta, Maarif' } });
  fireEvent.click(within(form).getByRole('button', { name: 'Enregistrer' }));
  expect(await screen.findByText('Adresse de livraison enregistrée')).toBeInTheDocument();
  expect(getDb().users.find((user) => user.id === MERCHANT_ID).delivery.address).toBe('8 rue Ibn Battouta, Maarif');
});

test('"Contacter le fournisseur" on a supplier page starts a conversation', async () => {
  await signIn();
  const supplier = getDb().suppliers.find((item) => item.status === 'APPROVED');
  const before = getDb().conversations.length;
  renderAt(`/fournisseurs/${supplier.id}`);
  fireEvent.click(await screen.findByRole('button', { name: 'Contacter le fournisseur' }, SLOW));
  const dialog = await screen.findByRole('dialog', { name: `Écrire à ${supplier.name}` });
  fireEvent.change(within(dialog).getByLabelText(/Votre message/), { target: { value: 'Livrez-vous à Casablanca ?' } });
  fireEvent.click(within(dialog).getByRole('button', { name: 'Envoyer' }));
  expect(await screen.findByText('Message envoyé')).toBeInTheDocument();
  const created = getDb().conversations.slice(before);
  expect(created).toHaveLength(1);
  expect(created[0]).toMatchObject({ type: 'INQUIRY', supplierId: supplier.id, merchantId: MERCHANT_ID });
});

test('a visitor is asked to sign in to contact a supplier', async () => {
  const supplier = getDb().suppliers.find((item) => item.status === 'APPROVED');
  renderAt(`/fournisseurs/${supplier.id}`);
  expect(await screen.findByRole('link', { name: 'Contacter le fournisseur' }, SLOW)).toHaveAttribute('href', '/connexion');
});
