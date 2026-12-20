import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from 'context/AuthContext';
import { ToastProvider } from 'context/ToastContext';
import { AppRoutes } from 'routes/AppRoutes';
import { getDb, resetDb } from 'services/mock/db';
import { clearSession, saveSession } from 'services/session';

jest.setTimeout(20000);
// The admin pages are lazy-loaded: the first render waits for the chunk.
const SLOW = { timeout: 8000 };

beforeEach(() => {
  resetDb(new Date());
  saveSession({ user: { id: 'u-admin', role: 'admin', name: 'Salma Idrissi', email: 'admin@soukpro.ma' } }, true);
});
afterEach(clearSession);

const renderPage = (path = '/admin/commandes') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

test('counts the orders per status group in the tabs', async () => {
  const orders = getDb().orders;
  renderPage();
  const tabs = await screen.findByRole('tablist', { name: 'Filtrer par statut' }, SLOW);
  expect(await within(tabs).findByRole('tab', { name: new RegExp(`Toutes\\s*${orders.length}`) })).toBeInTheDocument();
  const delivered = orders.filter((order) => order.status === 'DELIVERED').length;
  expect(within(tabs).getByRole('tab', { name: new RegExp(`Livrées\\s*${delivered}`) })).toBeInTheDocument();
});

test('the delivered tab only lists delivered orders and their revenue', async () => {
  renderPage('/admin/commandes?statut=livrees');
  const table = await screen.findByRole('table', { name: 'Commandes : livrées' }, SLOW);
  await within(table).findAllByText('Livrée');
  expect(within(table).queryByText('En attente')).not.toBeInTheDocument();
  expect(screen.getByText(/de chiffre d’affaires livré/)).toBeInTheDocument();
});

test('opens an order with its lines and status timeline, read-only', async () => {
  const order = getDb().orders[0];
  renderPage(`/admin/commandes?commande=${order.id}`);
  const sheet = await screen.findByRole('dialog', { name: `Commande ${order.id}` }, SLOW);
  const lines = within(sheet).getByRole('table', { name: `Lignes de la commande ${order.id}` });
  // header + one row per line + total
  expect(within(lines).getAllByRole('row')).toHaveLength(order.lines.length + 2);
  expect(within(sheet).getByText('Suivi')).toBeInTheDocument();
  expect(within(sheet).queryByRole('button', { name: /Annuler|Modifier|Supprimer/ })).not.toBeInTheDocument();
  fireEvent.keyDown(sheet, { key: 'Escape' });
});
