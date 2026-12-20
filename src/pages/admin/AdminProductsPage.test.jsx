import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { getCatalogue } from 'services/catalogueService';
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

const renderPage = (path = '/admin/produits') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

test('the admin cannot edit a product', async () => {
  renderPage();
  const [actions] = await screen.findAllByRole('button', { name: /^Actions pour/ }, SLOW);
  fireEvent.keyDown(actions, { key: 'Enter' });
  const items = await screen.findAllByRole('menuitem');
  expect(items.map((item) => item.textContent)).not.toEqual(expect.arrayContaining([expect.stringMatching(/Modifier/)]));
});

test('a submitted product is hidden until the admin publishes it', async () => {
  const id = 'huile-argan-alimentaire-carton-6';
  expect(getCatalogue().getCatalogueProduct(id)).toBeUndefined();

  renderPage('/admin/produits?statut=PENDING');
  const table = await screen.findByRole('table', { name: 'Produits : à valider' }, SLOW);
  await waitFor(() => expect(within(table).getAllByRole('button', { name: /^Actions pour/ })).toHaveLength(3));

  fireEvent.click(within(table).getByRole('button', { name: /^Publier Huile d’argan/ }));
  fireEvent.click(within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Publier le produit' }));

  expect(await screen.findByText('Produit publié')).toBeInTheDocument();
  expect(getCatalogue().getCatalogueProduct(id)).toBeDefined();
});

test('refusing a product needs a reason, shown in its panel', async () => {
  renderPage('/admin/produits?produit=cahier-96-pages-lot-50');
  const sheet = await screen.findByRole('dialog', {}, SLOW);
  fireEvent.click(within(sheet).getByRole('button', { name: 'Refuser' }));

  const confirm = await screen.findByRole('alertdialog');
  const button = within(confirm).getByRole('button', { name: 'Refuser le produit' });
  expect(button).toBeDisabled();
  fireEvent.change(within(confirm).getByRole('textbox', { name: /Motif du refus/ }), {
    target: { value: 'La photo ne montre pas le produit vendu.' },
  });
  fireEvent.click(button);

  expect(await screen.findByText('Produit refusé')).toBeInTheDocument();
  expect(await within(screen.getByRole('dialog')).findByText('La photo ne montre pas le produit vendu.', { selector: 'p' })).toBeInTheDocument();
});

test('opens filtered by supplier from the address and explains hidden products', async () => {
  // karton-pro is suspended in the demo data: its products are hidden.
  renderPage('/admin/produits?fournisseur=karton-pro');
  const table = await screen.findByRole('table', { name: 'Produits' }, SLOW);
  const rows = (await within(table).findAllByRole('button', { name: /^Actions pour/ })).length;
  expect(rows).toBe(2);
  expect(within(table).getAllByText('Fournisseur suspendu')).toHaveLength(2);
});

test('shows the price tiers in the details panel', async () => {
  renderPage('/admin/produits?produit=sacs-poubelle-100l-carton-200');
  const sheet = await screen.findByRole('dialog', {}, SLOW);
  const tiers = within(sheet).getByRole('table', { name: 'Prix unitaire selon la quantité commandée' });
  expect(within(tiers).getAllByRole('row')).toHaveLength(4);
  expect(within(sheet).getByText('Visible dans le catalogue')).toBeInTheDocument();
});

test('the Refuser button on the row asks for the reason', async () => {
  renderPage('/admin/produits?statut=PENDING');
  const table = await screen.findByRole('table', { name: 'Produits : à valider' }, SLOW);
  fireEvent.click(await within(table).findByRole('button', { name: /^Refuser Café moulu/ }));
  const confirm = await screen.findByRole('alertdialog');
  expect(within(confirm).getByRole('textbox', { name: /Motif du refus/ })).toBeRequired();
  expect(within(confirm).getByRole('button', { name: 'Refuser le produit' })).toBeDisabled();
});

test('deletes a product after confirmation', async () => {
  const id = 'huile-olive-extra-vierge-5l';
  renderPage('/admin/produits?fournisseur=huilerie-zitoun');
  const name = getCatalogue().getCatalogueProduct(id).name;
  fireEvent.click(await screen.findByRole('button', { name: `Supprimer ${name}` }, SLOW));
  const confirm = await screen.findByRole('alertdialog');
  expect(confirm).toHaveTextContent('irréversible');
  fireEvent.click(within(confirm).getByRole('button', { name: 'Supprimer le produit' }));

  expect(await screen.findByText('Produit supprimé')).toBeInTheDocument();
  expect(getCatalogue().getCatalogueProduct(id)).toBeUndefined();
  await waitFor(() => expect(screen.queryByRole('button', { name: `Supprimer ${name}` })).not.toBeInTheDocument());
});
