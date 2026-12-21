import { fireEvent, render, screen, within } from '@testing-library/react';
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

const renderAt = (path = '/espace-fournisseur/statistiques') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

const cellNumbers = (table) =>
  within(table)
    .getAllByRole('row')
    .slice(1)
    .map((row) => Number(within(row).getAllByRole('cell').at(-1).textContent.replace(/[^\d,]/g, '').replace(',', '.')));

beforeEach(() => {
  resetDb(new Date());
  const user = getDb().users.find((candidate) => candidate.supplierId === SUPPLIER_ID);
  saveSession({ user: { id: user.id, role: user.role, name: user.name, email: user.email, supplierId: SUPPLIER_ID } }, true);
});
afterEach(clearSession);

test('counts only the supplier’s own orders of the period', async () => {
  // The demo orders cover the last 6 months: the default period sees them all.
  const own = getDb().orders.filter((order) => order.supplierId === SUPPLIER_ID).length;
  renderAt();
  expect(await screen.findByRole('heading', { level: 1, name: 'Statistiques' }, SLOW)).toBeInTheDocument();
  const card = screen.getByRole('heading', { name: 'Commandes par mois' }).closest('section');
  fireEvent.click(await within(card).findByRole('button', { name: 'Voir les données' }, SLOW));
  const counts = cellNumbers(within(card).getByRole('table', { name: 'Commandes par mois' }));
  expect(counts.reduce((sum, value) => sum + value, 0)).toBe(own);
});

test('ranks the supplier’s best clients', async () => {
  renderAt();
  const card = (await screen.findByRole('heading', { name: 'Mes meilleurs clients' }, SLOW)).closest('section');
  fireEvent.click(await within(card).findByRole('button', { name: 'Voir les données' }, SLOW));
  const table = within(card).getByRole('table', { name: 'Mes meilleurs clients' });
  const revenues = cellNumbers(table);
  expect(revenues.length).toBeGreaterThan(0);
  revenues.forEach((value) => expect(Number.isFinite(value)).toBe(true));
  expect([...revenues].sort((a, b) => b - a)).toEqual(revenues);
});

test('reads the period from the address', async () => {
  renderAt('/espace-fournisseur/statistiques?periode=30j');
  expect(await screen.findByRole('combobox', { name: 'Période' }, SLOW)).toHaveTextContent('30 derniers jours');
});
