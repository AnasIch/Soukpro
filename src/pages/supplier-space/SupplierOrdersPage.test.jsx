import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from 'context/AuthContext';
import { ToastProvider } from 'context/ToastContext';
import { AppRoutes } from 'routes/AppRoutes';
import { getDb, resetDb } from 'services/mock/db';
import { clearSession, saveSession } from 'services/session';

jest.setTimeout(20000);
// The supplier space is lazy-loaded: the first render waits for the chunk.
const SLOW = { timeout: 8000 };
const SUPPLIER_ID = 'derb-omar-distribution';

const renderAt = (path = '/espace-fournisseur/commandes') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

const orderById = (id) => getDb().orders.find((order) => order.id === id);
const pendingOrders = () => getDb().orders.filter((order) => order.supplierId === SUPPLIER_ID && order.status === 'PENDING');

beforeEach(() => {
  resetDb(new Date());
  const user = getDb().users.find((candidate) => candidate.supplierId === SUPPLIER_ID);
  saveSession({ user: { id: user.id, role: user.role, name: user.name, email: user.email, supplierId: SUPPLIER_ID } }, true);
});
afterEach(clearSession);

test('only the supplier’s orders, with the new ones counted in "À traiter"', async () => {
  const own = getDb().orders.filter((order) => order.supplierId === SUPPLIER_ID);
  renderAt();
  const tabs = await screen.findByRole('tablist', { name: 'Filtrer par statut' }, SLOW);
  expect(await within(tabs).findByRole('tab', { name: new RegExp(`Toutes\\s*${own.length}`) })).toBeInTheDocument();
  expect(within(tabs).getByRole('tab', { name: new RegExp(`À traiter\\s*${pendingOrders().length}`) })).toBeInTheDocument();
});

test('accepts a new order from its row; the merchant is told', async () => {
  const order = pendingOrders()[0];
  renderAt('/espace-fournisseur/commandes?statut=en-attente');
  fireEvent.click(await screen.findByRole('button', { name: `Accepter : ${order.id}` }, SLOW));
  expect(await screen.findByText('Commande acceptée')).toBeInTheDocument();
  expect(orderById(order.id).status).toBe('ACCEPTED');
  expect(getDb().notifications.some((item) => item.recipient === order.merchantId && item.orderId === order.id)).toBe(true);
});

test('refusing asks for a reason, shown in the order’s timeline', async () => {
  const order = pendingOrders()[0];
  renderAt(`/espace-fournisseur/commandes?commande=${order.id}`);
  const sheet = await screen.findByRole('dialog', { name: `Commande ${order.id}` }, SLOW);
  expect(within(sheet).getByText('Téléphone')).toBeInTheDocument();
  fireEvent.click(within(sheet).getByRole('button', { name: 'Refuser' }));

  const dialog = await screen.findByRole('alertdialog', { name: `Refuser la commande ${order.id} ?` });
  const confirm = within(dialog).getByRole('button', { name: 'Refuser la commande' });
  expect(confirm).toBeDisabled();
  fireEvent.change(within(dialog).getByRole('textbox', { name: /Motif pour le commerçant/ }), { target: { value: 'Rupture de stock' } });
  fireEvent.click(confirm);

  expect(await screen.findByText('Commande refusée')).toBeInTheDocument();
  expect(orderById(order.id).status).toBe('REFUSED');
  await waitFor(() => expect(within(screen.getByRole('dialog', { name: `Commande ${order.id}` })).getByText('Motif : Rupture de stock')).toBeInTheDocument());
});

test('an accepted order moves forward from its details', async () => {
  const accepted = getDb().orders.find((order) => order.supplierId === SUPPLIER_ID && order.status === 'ACCEPTED');
  renderAt(`/espace-fournisseur/commandes?commande=${accepted.id}`);
  const sheet = await screen.findByRole('dialog', { name: `Commande ${accepted.id}` }, SLOW);
  expect(within(sheet).getByRole('button', { name: 'Annuler la commande' })).toBeInTheDocument();
  fireEvent.click(within(sheet).getByRole('button', { name: 'Passer en préparation' }));
  expect(await within(sheet).findByRole('button', { name: 'Marquer comme expédiée' })).toBeInTheDocument();
  expect(orderById(accepted.id).status).toBe('PREPARING');
});

test('a delivered order is read-only', async () => {
  const delivered = getDb().orders.find((order) => order.supplierId === SUPPLIER_ID && order.status === 'DELIVERED');
  renderAt(`/espace-fournisseur/commandes?commande=${delivered.id}`);
  const sheet = await screen.findByRole('dialog', { name: `Commande ${delivered.id}` }, SLOW);
  expect(within(sheet).queryByRole('button', { name: /Accepter|Refuser|Annuler la commande|Marquer/ })).not.toBeInTheDocument();
});
