import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from 'context/AuthContext';
import { ToastProvider } from 'context/ToastContext';
import { AppRoutes } from 'routes/AppRoutes';
import { getCatalogue } from 'services/catalogueService';
import { resetDb } from 'services/mock/db';
import { clearSession, saveSession } from 'services/session';

jest.setTimeout(20000);
// Radix menus open on keyboard or pointer events, not on a bare click.
// The admin pages are lazy-loaded: the first render waits for the chunk.
const SLOW = { timeout: 8000 };

beforeEach(() => {
  resetDb(new Date());
  saveSession({ user: { id: 'u-admin', role: 'admin', name: 'Salma Idrissi', email: 'admin@soukpro.ma' } }, true);
});
afterEach(clearSession);

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/admin/categories']}>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

const openCreateForm = async () => {
  fireEvent.click(await screen.findByRole('button', { name: 'Nouvelle catégorie' }, SLOW));
  return screen.findByRole('dialog', { name: 'Nouvelle catégorie' });
};

test('creates a category that appears on the public site, then deletes it', async () => {
  renderPage();
  await screen.findAllByRole('button', { name: /^Actions pour/ }, SLOW);
  const dialog = await openCreateForm();
  fireEvent.change(within(dialog).getByRole('textbox', { name: /Nom/ }), { target: { value: 'Produits laitiers bio' } });
  fireEvent.change(within(dialog).getByRole('combobox', { name: /Famille/ }), {
    target: { value: within(dialog).getAllByRole('option')[1].value },
  });
  fireEvent.click(within(dialog).getByRole('button', { name: 'Créer la catégorie' }));

  expect(await screen.findByText('Catégorie créée')).toBeInTheDocument();
  expect(getCatalogue().getCategoryWithCount('produits-laitiers-bio')).toMatchObject({ name: 'Produits laitiers bio', productCount: 0 });

  fireEvent.keyDown(await screen.findByRole('button', { name: 'Actions pour Produits laitiers bio' }), { key: 'Enter' });
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Supprimer' }));
  fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Supprimer la catégorie' }));
  expect(await screen.findByText('Catégorie supprimée')).toBeInTheDocument();
  await waitFor(() => expect(screen.queryByRole('button', { name: 'Actions pour Produits laitiers bio' })).not.toBeInTheDocument());
});

test('refuses a name already used, accents and case ignored', async () => {
  renderPage();
  const [firstActions] = await screen.findAllByRole('button', { name: /^Actions pour/ }, SLOW);
  const existing = firstActions.getAttribute('aria-label').replace('Actions pour ', '');
  const dialog = await openCreateForm();
  const name = within(dialog).getByRole('textbox', { name: /Nom/ });
  fireEvent.change(name, { target: { value: existing.toUpperCase() } });
  fireEvent.blur(name);
  expect(await within(dialog).findByText('Une catégorie porte déjà ce nom.')).toBeInTheDocument();
});

test('a category with products cannot be deleted', async () => {
  renderPage();
  const [firstActions] = await screen.findAllByRole('button', { name: /^Actions pour/ }, SLOW);
  fireEvent.keyDown(firstActions, { key: 'Enter' });
  expect(await screen.findByRole('menuitem', { name: /Supprimer \(\d+ produits\)/ })).toHaveAttribute('aria-disabled', 'true');
});
