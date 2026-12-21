import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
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

const signInSupplier = (supplierId = SUPPLIER_ID) => {
  const user = getDb().users.find((candidate) => candidate.supplierId === supplierId);
  saveSession({ user: { id: user.id, role: user.role, name: user.name, email: user.email, supplierId } }, true);
};
const renderPage = () =>
  render(
    <MemoryRouter initialEntries={['/espace-fournisseur/entreprise']}>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
const supplier = (id = SUPPLIER_ID) => getDb().suppliers.find((item) => item.id === id);
const type = (field, value) => fireEvent.change(field, { target: { value } });

beforeEach(() => {
  resetDb(new Date());
  signInSupplier();
});
afterEach(clearSession);

test('edits the public page details, with a live preview of the card', async () => {
  renderPage();
  const form = await screen.findByRole('form', { name: 'Fiche entreprise' }, SLOW);
  const name = within(form).getByLabelText(/Nom de l’entreprise/);
  await waitFor(() => expect(name).toHaveValue('Derb Omar Distribution'));

  type(name, 'Derb Omar Grossiste');
  type(within(form).getByLabelText(/Ville/), 'Settat');
  expect(within(form).getByText('Région : Casablanca-Settat')).toBeInTheDocument();
  fireEvent.click(within(form).getByRole('radio', { name: 'Vert' }));
  const preview = screen.getByRole('heading', { name: 'Aperçu dans la liste des fournisseurs' }).closest('section');
  expect(within(preview).getByText('Derb Omar Grossiste')).toBeInTheDocument();

  fireEvent.click(within(form).getByRole('button', { name: 'Enregistrer' }));
  expect(await screen.findByText('Fiche entreprise enregistrée')).toBeInTheDocument();
  expect(supplier()).toMatchObject({ id: SUPPLIER_ID, name: 'Derb Omar Grossiste', city: 'Settat', region: 'Casablanca-Settat', logoColor: 'success' });
});

test('refuses the name of another supplier', async () => {
  renderPage();
  const form = await screen.findByRole('form', { name: 'Fiche entreprise' }, SLOW);
  const name = within(form).getByLabelText(/Nom de l’entreprise/);
  await waitFor(() => expect(name).toHaveValue('Derb Omar Distribution'));
  type(name, 'Huilerie Zitoun');
  fireEvent.click(within(form).getByRole('button', { name: 'Enregistrer' }));
  expect(await within(form).findByText('Un autre fournisseur porte déjà ce nom.')).toBeInTheDocument();
  expect(supplier().name).toBe('Derb Omar Distribution');
});

test('a supplier not approved yet can complete its page while it waits', async () => {
  const pending = getDb().suppliers.find((item) => item.status === 'PENDING');
  signInSupplier(pending.id);
  renderPage();
  expect(await screen.findByText(/Demande en cours d’examen/, {}, SLOW)).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Voir ma page publique' })).not.toBeInTheDocument();
  const form = screen.getByRole('form', { name: 'Fiche entreprise' });
  await waitFor(() => expect(within(form).getByLabelText(/Nom de l’entreprise/)).toHaveValue(pending.name));
  type(within(form).getByLabelText(/Présentation/), 'Grossiste en produits d’entretien, livraison dans toute la région.');
  fireEvent.click(within(form).getByRole('button', { name: 'Enregistrer' }));
  expect(await screen.findByText('Fiche entreprise enregistrée')).toBeInTheDocument();
  expect(supplier(pending.id).description).toBe('Grossiste en produits d’entretien, livraison dans toute la région.');
});
