import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from 'context/AuthContext';
import { ToastProvider } from 'context/ToastContext';
import { AppRoutes } from 'routes/AppRoutes';
import { login } from 'services/authService';
import { getDb, resetDb } from 'services/mock/db';
import { clearSession, getSessionUser, saveSession } from 'services/session';

jest.setTimeout(20000);
// The admin pages are lazy-loaded: the first render waits for the chunk.
const SLOW = { timeout: 8000 };

beforeEach(() => {
  resetDb(new Date());
  saveSession({ user: { id: 'u-admin', role: 'admin', name: 'Salma Idrissi', email: 'admin@soukpro.ma' } }, true);
});
afterEach(clearSession);

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/admin/parametres']}>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

const type = (field, value) => fireEvent.change(field, { target: { value } });

test('saves the profile and shows the new name in the account menu', async () => {
  renderPage();
  const form = await screen.findByRole('form', { name: 'Profil' }, SLOW);
  const phone = within(form).getByLabelText('Téléphone');
  await waitFor(() => expect(phone).toHaveValue('05 22 00 00 01'));
  type(within(form).getByLabelText(/Nom complet/), 'Salma Idrissi Alami');
  fireEvent.click(within(form).getByRole('button', { name: 'Enregistrer' }));
  expect(await screen.findByText('Profil enregistré')).toBeInTheDocument();
  expect(getDb().users.find((user) => user.id === 'u-admin').name).toBe('Salma Idrissi Alami');
  expect(getSessionUser().name).toBe('Salma Idrissi Alami');
  expect(screen.getByRole('button', { name: 'Compte de Salma Idrissi Alami' })).toBeInTheDocument();
});

test('refuses an email already used by another account', async () => {
  renderPage();
  const form = await screen.findByRole('form', { name: 'Profil' }, SLOW);
  const email = within(form).getByLabelText(/Adresse email/);
  await waitFor(() => expect(within(form).getByLabelText('Téléphone')).toHaveValue('05 22 00 00 01'));
  type(email, 'karim.admin@soukpro.ma');
  fireEvent.click(within(form).getByRole('button', { name: 'Enregistrer' }));
  expect(await within(form).findByText('Un autre compte utilise déjà cette adresse email.')).toBeInTheDocument();
  expect(getDb().users.find((user) => user.id === 'u-admin').email).toBe('admin@soukpro.ma');
});

test('changes the password only with the right current one', async () => {
  renderPage();
  const form = await screen.findByRole('form', { name: 'Mot de passe' }, SLOW);
  const submit = within(form).getByRole('button', { name: 'Changer le mot de passe' });
  type(within(form).getByLabelText(/Mot de passe actuel/), 'Faux2026!');
  type(within(form).getByLabelText(/^Nouveau mot de passe/), 'Nouveau2027');
  type(within(form).getByLabelText(/Confirmer le nouveau/), 'Nouveau2027');
  fireEvent.click(submit);
  expect(await within(form).findByText('Le mot de passe actuel est incorrect.')).toBeInTheDocument();

  type(within(form).getByLabelText(/Mot de passe actuel/), 'Admin2026!');
  fireEvent.click(submit);
  expect(await screen.findByText('Mot de passe modifié')).toBeInTheDocument();
  await expect(login({ identifier: 'admin@soukpro.ma', password: 'Nouveau2027' })).resolves.toHaveProperty('user');
  await expect(login({ identifier: 'admin@soukpro.ma', password: 'Admin2026!' })).rejects.toMatchObject({ code: 'invalid_credentials' });
});

test('resets the demo data after confirmation', async () => {
  const category = getDb().categories[0];
  getDb().categories.splice(0, 1);
  renderPage();
  fireEvent.click(await screen.findByRole('button', { name: 'Réinitialiser' }, SLOW));
  const dialog = await screen.findByRole('alertdialog', { name: 'Réinitialiser les données de démonstration ?' });
  fireEvent.click(within(dialog).getByRole('button', { name: 'Réinitialiser' }));
  expect(await screen.findByText('Données réinitialisées')).toBeInTheDocument();
  expect(getDb().categories.some((item) => item.id === category.id)).toBe(true);
});
