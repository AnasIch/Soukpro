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

const renderPage = (path = '/admin/fournisseurs') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

test('lists the pending requests from the status in the address', async () => {
  renderPage('/admin/fournisseurs?statut=PENDING');
  const table = await screen.findByRole('table', { name: 'Fournisseurs : en attente' }, SLOW);
  expect(await within(table).findByText('Confiserie Dar Hilal')).toBeInTheDocument();
  expect(within(table).getByText('Nour Hygiène Pro')).toBeInTheDocument();
  expect(within(table).queryByText('Huilerie Zitoun')).not.toBeInTheDocument();
  expect(screen.getByRole('tab', { name: /En attente\s*2/ })).toHaveAttribute('aria-selected', 'true');
});

test('approves a request from the details panel', async () => {
  renderPage('/admin/fournisseurs?fournisseur=confiserie-dar-hilal');
  const sheet = await screen.findByRole('dialog', {}, SLOW);
  expect(within(sheet).getByText('Cette demande attend votre décision. Vérifiez les informations avant d’approuver.')).toBeInTheDocument();
  fireEvent.click(within(sheet).getByRole('button', { name: 'Approuver' }));
  fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Approuver' }));

  expect(await screen.findByText('Fournisseur approuvé')).toBeInTheDocument();
  await waitFor(() => expect(within(screen.getByRole('dialog')).getByRole('button', { name: 'Suspendre' })).toBeInTheDocument());
});

test('a rejected request shows its reason', async () => {
  renderPage('/admin/fournisseurs?fournisseur=bazar-express-import');
  const sheet = await screen.findByRole('dialog', {}, SLOW);
  expect(within(sheet).getByText('Motif du rejet')).toBeInTheDocument();
  expect(within(sheet).queryByRole('button', { name: /Approuver|Suspendre/ })).not.toBeInTheDocument();
});

test('suspends an approved supplier, which hides its products', async () => {
  renderPage('/admin/fournisseurs?fournisseur=huilerie-zitoun');
  const sheet = await screen.findByRole('dialog', {}, SLOW);
  fireEvent.click(within(sheet).getByRole('button', { name: 'Suspendre' }));
  fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Suspendre le fournisseur' }));
  expect(await screen.findByText('Fournisseur suspendu')).toBeInTheDocument();
  expect(
    await within(screen.getByRole('dialog')).findByText('Masqués du catalogue public tant que le fournisseur n’est pas approuvé.')
  ).toBeInTheDocument();
});
