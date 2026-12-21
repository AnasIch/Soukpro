import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from 'context/AuthContext';
import { ToastProvider } from 'context/ToastContext';
import { AppRoutes } from 'routes/AppRoutes';
import { resetDb } from 'services/mock/db';
import { clearSession, saveSession } from 'services/session';

jest.setTimeout(20000);
// The admin pages are lazy-loaded: the first render waits for the chunk.
const SLOW = { timeout: 8000 };

beforeEach(() => {
  resetDb(new Date());
  saveSession({ user: { id: 'u-admin', role: 'admin', name: 'Salma Idrissi', email: 'admin@soukpro.ma' } }, true);
});
afterEach(clearSession);

const renderAdmin = (path = '/admin') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

test('shows the dashboard inside the admin layout', async () => {
  renderAdmin();
  expect(await screen.findByRole('heading', { level: 1, name: 'Tableau de bord' }, SLOW)).toBeInTheDocument();

  const nav = screen.getByRole('navigation', { name: 'Administration' });
  expect(within(nav).getByRole('link', { name: /Tableau de bord/ })).toHaveAttribute('aria-current', 'page');
  expect(await within(nav).findByText('2')).toBeInTheDocument();

  const kpis = screen.getByRole('list', { name: 'Indicateurs clés' });
  expect(await within(kpis).findByRole('link', { name: /Commerçants/ })).toHaveTextContent('20');
  expect(await screen.findByRole('button', { name: 'Notifications, 5 non lues' })).toBeInTheDocument();
  expect(screen.getByText('Données de démonstration')).toBeInTheDocument();
  expect(await screen.findByRole('table', { name: 'Dernières commandes' })).toBeInTheDocument();
  expect(screen.getByRole('region', { name: 'Activité récente' })).toBeInTheDocument();
});

test('approving a request updates the widget and the sidebar badge', async () => {
  renderAdmin();
  const card = await screen.findByRole('region', { name: 'Demandes fournisseurs' }, SLOW);
  const [approve] = await within(card).findAllByRole('button', { name: 'Approuver' });
  fireEvent.click(approve);

  const dialog = await screen.findByRole('alertdialog');
  fireEvent.click(within(dialog).getByRole('button', { name: 'Approuver' }));

  expect(await screen.findByText('Fournisseur approuvé')).toBeInTheDocument();
  await waitFor(() => expect(within(card).getAllByRole('button', { name: 'Approuver' })).toHaveLength(1));
  const nav = screen.getByRole('navigation', { name: 'Administration' });
  expect(await within(nav).findByText('1')).toBeInTheDocument();
});

test('a rejection needs a reason', async () => {
  renderAdmin();
  const card = await screen.findByRole('region', { name: 'Demandes fournisseurs' }, SLOW);
  const [reject] = await within(card).findAllByRole('button', { name: 'Rejeter' });
  fireEvent.click(reject);

  const dialog = await screen.findByRole('alertdialog');
  const confirm = within(dialog).getByRole('button', { name: 'Rejeter la demande' });
  expect(confirm).toBeDisabled();
  fireEvent.change(within(dialog).getByRole('textbox', { name: /Motif du rejet/ }), {
    target: { value: 'Registre de commerce manquant' },
  });
  fireEvent.click(confirm);
  expect(await screen.findByText('Demande rejetée')).toBeInTheDocument();
});

test('an unknown admin address shows a not-found message inside the layout', async () => {
  renderAdmin('/admin/inconnue');
  expect(await screen.findByRole('heading', { level: 1, name: 'Page introuvable' }, SLOW)).toBeInTheDocument();
  expect(screen.getByText('Cette page n’existe pas')).toBeInTheDocument();
});
