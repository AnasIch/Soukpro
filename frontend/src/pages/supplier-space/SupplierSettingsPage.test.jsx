import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from 'context/AuthContext';
import { ToastProvider } from 'context/ToastContext';
import { AppRoutes } from 'routes/AppRoutes';
import { DEMO_SUPPLIER, login } from 'services/authService';
import { getDb, resetDb } from 'services/mock/db';
import { clearSession, getSessionUser, saveSession } from 'services/session';

jest.setTimeout(20000);
// The supplier space is lazy-loaded: the first render waits for the chunk.
const SLOW = { timeout: 8000 };

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/espace-fournisseur/parametres']}>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
const type = (field, value) => fireEvent.change(field, { target: { value } });
let account;

beforeEach(async () => {
  resetDb(new Date());
  const { user } = await login({ identifier: DEMO_SUPPLIER.email, password: DEMO_SUPPLIER.password });
  saveSession({ user }, true);
  account = user;
});
afterEach(clearSession);

test('the supplier renames itself; the company keeps its own name', async () => {
  const companyName = getDb().suppliers.find((item) => item.id === account.supplierId).name;
  renderPage();
  const form = await screen.findByRole('form', { name: 'Profil' }, SLOW);
  const name = within(form).getByLabelText(/Nom complet/);
  await waitFor(() => expect(name).toHaveValue(account.name));
  type(name, 'Youssef Benali');
  fireEvent.click(within(form).getByRole('button', { name: 'Enregistrer' }));
  expect(await screen.findByText('Profil enregistré')).toBeInTheDocument();
  expect(getSessionUser().name).toBe('Youssef Benali');
  expect(getDb().suppliers.find((item) => item.id === account.supplierId).name).toBe(companyName);
});

test('changes the password, then signs in with the new one', async () => {
  renderPage();
  const form = await screen.findByRole('form', { name: 'Mot de passe' }, SLOW);
  type(within(form).getByLabelText(/Mot de passe actuel/), DEMO_SUPPLIER.password);
  type(within(form).getByLabelText(/^Nouveau mot de passe/), 'Fournisseur2027');
  type(within(form).getByLabelText(/Confirmer/), 'Fournisseur2027');
  fireEvent.click(within(form).getByRole('button', { name: 'Changer le mot de passe' }));
  expect(await screen.findByText('Mot de passe modifié')).toBeInTheDocument();
  await expect(login({ identifier: DEMO_SUPPLIER.email, password: 'Fournisseur2027' })).resolves.toBeTruthy();
});

test('points to the company page; no demo tools here', async () => {
  renderPage();
  expect(await screen.findByRole('link', { name: 'Modifier mon entreprise' }, SLOW)).toHaveAttribute('href', '/espace-fournisseur/entreprise');
  expect(screen.queryByRole('heading', { name: /démonstration/i })).not.toBeInTheDocument();
});
