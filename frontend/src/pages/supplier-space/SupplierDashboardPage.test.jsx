import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from 'context/AuthContext';
import { ToastProvider } from 'context/ToastContext';
import { AppRoutes } from 'routes/AppRoutes';
import { getDb, resetDb } from 'services/mock/db';
import { clearSession, saveSession } from 'services/session';

jest.setTimeout(20000);
// The supplier space is lazy-loaded: the first render waits for the chunk.
const SLOW = { timeout: 8000 };

const signInSupplier = (supplierId) => {
  const user = getDb().users.find((candidate) => candidate.supplierId === supplierId);
  saveSession({ user: { id: user.id, role: user.role, name: user.name, email: user.email, supplierId } }, true);
  return user;
};

const renderAt = (path = '/espace-fournisseur') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

beforeEach(() => resetDb(new Date()));
afterEach(clearSession);

test('the demo supplier sees its figures and the new orders to answer first', async () => {
  const user = signInSupplier('derb-omar-distribution');
  const pending = getDb().orders.filter((order) => order.supplierId === 'derb-omar-distribution' && order.status === 'PENDING');
  expect(pending.length).toBeGreaterThan(0);
  renderAt();

  expect(await screen.findByRole('heading', { level: 1, name: `Bonjour ${user.name.split(' ')[0]}` }, SLOW)).toBeInTheDocument();
  const kpis = screen.getByRole('list', { name: 'Indicateurs clés' });
  expect(await within(kpis).findByText('À traiter')).toBeInTheDocument();
  expect(within(kpis).getByText('Chiffre d’affaires livré')).toBeInTheDocument();

  const table = await screen.findByRole('table', { name: 'Commandes à traiter' });
  const rows = await within(table).findAllByRole('row');
  // The first data row is a new order (status "En attente").
  expect(within(rows[1]).getByText('En attente')).toBeInTheDocument();
  pending.forEach((order) => expect(within(table).getByRole('link', { name: order.id })).toBeInTheDocument());

  // Sidebar badge: the new orders to answer.
  const nav = screen.getByRole('navigation', { name: 'Espace fournisseur' });
  expect(await within(nav).findByRole('link', { name: new RegExp(`Commandes\\s*${pending.length} en attente`) })).toBeInTheDocument();
});

test('a supplier not approved yet sees where its request stands', async () => {
  const pendingSupplier = getDb().suppliers.find((supplier) => supplier.status === 'PENDING');
  signInSupplier(pendingSupplier.id);
  renderAt();
  expect(await screen.findByRole('heading', { name: 'Votre demande est en cours d’examen' }, SLOW)).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Compléter ma fiche entreprise' })).toHaveAttribute('href', '/espace-fournisseur/entreprise');
  expect(screen.queryByRole('list', { name: 'Indicateurs clés' })).not.toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Ajouter un produit' })).not.toBeInTheDocument();
});
