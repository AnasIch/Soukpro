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

const renderPage = (path = '/admin/utilisateurs') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

test('lists the accounts and filters them by role', async () => {
  renderPage();
  expect(await screen.findByRole('heading', { level: 1, name: 'Utilisateurs' }, SLOW)).toBeInTheDocument();
  const tabs = screen.getByRole('tablist', { name: 'Filtrer par rôle' });
  const merchantsTab = await within(tabs).findByRole('tab', { name: /Commerçants\s*20/ });

  fireEvent.mouseDown(merchantsTab);
  fireEvent.click(merchantsTab);
  const table = await screen.findByRole('table', { name: 'Commerçants' });
  expect(within(table).getAllByText('Commerçant').length).toBeGreaterThan(0);
  expect(within(table).queryByText('Fournisseur')).not.toBeInTheDocument();
});

test('suspends a merchant from the details panel, then reactivates it', async () => {
  renderPage('/admin/utilisateurs?compte=u-m-02');
  const sheet = await screen.findByRole('dialog', {}, SLOW);
  fireEvent.click(await within(sheet).findByRole('button', { name: 'Suspendre le compte' }));

  const confirm = await screen.findByRole('alertdialog');
  fireEvent.click(within(confirm).getByRole('button', { name: 'Suspendre le compte' }));
  expect(await screen.findByText('Compte suspendu')).toBeInTheDocument();

  const reactivate = await within(screen.getByRole('dialog')).findByRole('button', { name: 'Réactiver le compte' });
  fireEvent.click(reactivate);
  fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Réactiver le compte' }));
  expect(await screen.findByText('Compte réactivé')).toBeInTheDocument();
});

test('an admin account cannot be suspended', async () => {
  renderPage('/admin/utilisateurs?compte=u-admin-2');
  const sheet = await screen.findByRole('dialog', {}, SLOW);
  await waitFor(() => expect(within(sheet).getByText('Un administrateur ne peut pas être suspendu.')).toBeInTheDocument());
  expect(within(sheet).queryByRole('button', { name: /Suspendre/ })).not.toBeInTheDocument();
});
