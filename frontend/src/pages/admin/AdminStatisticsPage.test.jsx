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

const renderPage = (path = '/admin/statistiques') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

test('shows the period indicators and the charts', async () => {
  renderPage();
  expect(await screen.findByRole('heading', { level: 1, name: 'Statistiques' }, SLOW)).toBeInTheDocument();
  const kpis = screen.getByRole('list', { name: 'Indicateurs de la période' });
  expect(within(kpis).getByText('Chiffre d’affaires livré')).toBeInTheDocument();
  expect(within(kpis).getByText('Panier moyen livré')).toBeInTheDocument();
  expect(await screen.findByRole('heading', { name: 'Meilleurs fournisseurs' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Commandes par ville' })).toBeInTheDocument();
  expect(screen.getByRole('combobox', { name: 'Période' })).toHaveTextContent('6 derniers mois');
});

test('the orders-per-month table adds up to every order of the period', async () => {
  // The demo orders cover the last 6 months: the default period sees them all.
  const total = getDb().orders.length;
  renderPage();
  const card = (await screen.findByRole('heading', { name: 'Commandes par mois' }, SLOW)).closest('section');
  const toggle = await within(card).findByRole('button', { name: 'Voir les données' }, SLOW);
  fireEvent.click(toggle);
  const table = within(card).getByRole('table', { name: 'Commandes par mois' });
  const counts = within(table)
    .getAllByRole('row')
    .slice(1)
    .map((row) => Number(within(row).getAllByRole('cell').at(-1).textContent.replace(/\s/g, '')));
  expect(counts.reduce((sum, value) => sum + value, 0)).toBe(total);
});

test('reads the period from the address', async () => {
  renderPage('/admin/statistiques?periode=30j');
  expect(await screen.findByRole('combobox', { name: 'Période' }, SLOW)).toHaveTextContent('30 derniers jours');
});
