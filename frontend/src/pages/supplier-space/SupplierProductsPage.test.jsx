import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from 'context/AuthContext';
import { ToastProvider } from 'context/ToastContext';
import { PRODUCT_PHOTO_GROUPS } from 'data/productPhotos';
import { AppRoutes } from 'routes/AppRoutes';
import { getDb, resetDb } from 'services/mock/db';
import { clearSession, saveSession } from 'services/session';

// jsdom cannot draw images: the photo preparation returns a small JPEG.
const UPLOADED = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ';
jest.mock('utils/photoUpload', () => ({
  ...jest.requireActual('utils/photoUpload'),
  // A plain function: CRA resets jest.fn() implementations before each test.
  preparePhoto: async () => UPLOADED,
}));

jest.setTimeout(20000);
// The supplier space is lazy-loaded: the first render waits for the chunk.
const SLOW = { timeout: 8000 };
const SUPPLIER_ID = 'derb-omar-distribution';

const signInSupplier = (supplierId = SUPPLIER_ID) => {
  const user = getDb().users.find((candidate) => candidate.supplierId === supplierId);
  saveSession({ user: { id: user.id, role: user.role, name: user.name, email: user.email, supplierId } }, true);
};
const renderAt = (path = '/espace-fournisseur/produits') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );
const own = () => getDb().products.filter((product) => product.supplierId === SUPPLIER_ID);
const productById = (id) => getDb().products.find((product) => product.id === id);
const type = (field, value) => fireEvent.change(field, { target: { value } });

beforeEach(() => {
  resetDb(new Date());
  signInSupplier();
});
afterEach(clearSession);

test('every photo offered exists', () => {
  PRODUCT_PHOTO_GROUPS.flatMap((group) => group.photos).forEach((photo) => expect(photo.id).toEqual(expect.any(String)));
});

test('lists only the supplier’s products, counted per status', async () => {
  renderAt();
  const tabs = await screen.findByRole('tablist', { name: 'Filtrer par statut' }, SLOW);
  expect(await within(tabs).findByRole('tab', { name: new RegExp(`Tous\\s*${own().length}`) })).toBeInTheDocument();
  const table = await screen.findByRole('table', { name: 'Mes produits' });
  // Paginated: the first page shows some of them.
  expect((await within(table).findAllByRole('row')).length).toBeGreaterThan(1);
  const other = getDb().products.find((product) => product.supplierId !== SUPPLIER_ID);
  expect(within(table).queryByText(other.name)).not.toBeInTheDocument();
});

test('proposes a new product, which waits for validation', async () => {
  renderAt('/espace-fournisseur/produits?nouveau=1');
  const dialog = await screen.findByRole('dialog', { name: 'Nouveau produit' }, SLOW);
  type(within(dialog).getByLabelText(/Nom du produit/), 'Semoule fine – sac 25 kg');
  await waitFor(() => expect(within(dialog).getByLabelText(/Catégorie/).querySelectorAll('option').length).toBeGreaterThan(1));
  type(within(dialog).getByLabelText(/Catégorie/), getDb().categories[0].id);
  type(within(dialog).getByLabelText(/Unité de vente/), 'sac');
  type(within(dialog).getByLabelText(/Prix HT/), '210');
  type(within(dialog).getByLabelText(/Quantité minimum/), '5');
  fireEvent.click(within(dialog).getByRole('button', { name: /Choisir une image d’exemple/ }));
  fireEvent.click(within(dialog).getByRole('radio', { name: 'T-shirt blanc porté' }));
  expect(within(dialog).getByText(/Prix dégressifs appliqués automatiquement/)).toBeInTheDocument();
  fireEvent.click(within(dialog).getByRole('button', { name: 'Envoyer pour validation' }));

  expect(await screen.findByText('Produit envoyé pour validation')).toBeInTheDocument();
  const created = own().find((product) => product.name === 'Semoule fine – sac 25 kg');
  expect(created).toMatchObject({ status: 'PENDING', price: 210, minQuantity: 5, unit: 'sac', alt: 'T-shirt blanc porté' });
});

test('accepts French decimal comma price and integer min quantity', async () => {
  renderAt('/espace-fournisseur/produits?nouveau=1');
  const dialog = await screen.findByRole('dialog', { name: 'Nouveau produit' }, SLOW);
  type(within(dialog).getByLabelText(/Nom du produit/), 'Sachet épices – pack 10');
  await waitFor(() => expect(within(dialog).getByLabelText(/Catégorie/).querySelectorAll('option').length).toBeGreaterThan(1));
  type(within(dialog).getByLabelText(/Catégorie/), getDb().categories[0].id);
  type(within(dialog).getByLabelText(/Unité de vente/), 'pack');
  type(within(dialog).getByLabelText(/Prix HT/), '4,5');
  type(within(dialog).getByLabelText(/Quantité minimum/), '10');
  fireEvent.click(within(dialog).getByRole('button', { name: /Choisir une image d’exemple/ }));
  fireEvent.click(within(dialog).getByRole('radio', { name: 'T-shirt blanc porté' }));
  fireEvent.click(within(dialog).getByRole('button', { name: 'Envoyer pour validation' }));

  expect(await screen.findByText('Produit envoyé pour validation')).toBeInTheDocument();
  const created = own().find((product) => product.name === 'Sachet épices – pack 10');
  expect(created).toMatchObject({ status: 'PENDING', price: 4.5, minQuantity: 10, unit: 'pack' });
});

test('proposes a product with the supplier’s own photo', async () => {
  renderAt('/espace-fournisseur/produits?nouveau=1');
  const dialog = await screen.findByRole('dialog', { name: 'Nouveau produit' }, SLOW);
  type(within(dialog).getByLabelText(/Nom du produit/), 'Couscous moyen – sac 10 kg');
  await waitFor(() => expect(within(dialog).getByLabelText(/Catégorie/).querySelectorAll('option').length).toBeGreaterThan(1));
  type(within(dialog).getByLabelText(/Catégorie/), getDb().categories[0].id);
  type(within(dialog).getByLabelText(/Unité de vente/), 'sac');
  type(within(dialog).getByLabelText(/Prix HT/), '95');
  const file = new File(['photo'], 'couscous.jpg', { type: 'image/jpeg' });
  fireEvent.change(within(dialog).getByLabelText('Envoyer la photo du produit'), { target: { files: [file] } });
  expect(await within(dialog).findByRole('img', { name: 'Aperçu du produit' })).toHaveAttribute('src', UPLOADED);
  expect(within(dialog).getByRole('button', { name: 'Changer de photo' })).toBeInTheDocument();
  fireEvent.click(within(dialog).getByRole('button', { name: 'Envoyer pour validation' }));

  expect(await screen.findByText('Produit envoyé pour validation')).toBeInTheDocument();
  expect(own().find((product) => product.name === 'Couscous moyen – sac 10 kg')).toMatchObject({ photo: UPLOADED, alt: 'Couscous moyen – sac 10 kg' });
});

test('a new price is live at once, without a new validation', async () => {
  const product = own().find((item) => item.status === 'PUBLISHED');
  renderAt(`/espace-fournisseur/produits?produit=${product.id}`);
  const dialog = await screen.findByRole('dialog', { name: `Modifier « ${product.name} »` }, SLOW);
  type(within(dialog).getByLabelText(/Prix HT/), String(product.price + 10));
  fireEvent.click(within(dialog).getByRole('button', { name: 'Enregistrer' }));
  expect(await screen.findByText('Produit enregistré')).toBeInTheDocument();
  expect(productById(product.id)).toMatchObject({ status: 'PUBLISHED', price: product.price + 10 });
});

test('a new name sends a published product back to validation', async () => {
  const product = own().find((item) => item.status === 'PUBLISHED');
  renderAt(`/espace-fournisseur/produits?produit=${product.id}`);
  const dialog = await screen.findByRole('dialog', { name: `Modifier « ${product.name} »` }, SLOW);
  expect(within(dialog).queryByText(/renverront le produit à la validation/)).not.toBeInTheDocument();
  type(within(dialog).getByLabelText(/Nom du produit/), `${product.name} bio`);
  expect(within(dialog).getByText(/renverront le produit à la validation/)).toBeInTheDocument();
  fireEvent.click(within(dialog).getByRole('button', { name: 'Enregistrer et renvoyer' }));
  expect(await screen.findByText('Envoyé pour validation')).toBeInTheDocument();
  expect(productById(product.id).status).toBe('PENDING');
});

test('a refused product shows its reason', async () => {
  const refused = getDb().products.find((product) => product.status === 'REJECTED');
  signInSupplier(refused.supplierId);
  renderAt(`/espace-fournisseur/produits?produit=${refused.id}`);
  const dialog = await screen.findByRole('dialog', { name: `Modifier « ${refused.name} »` }, SLOW);
  expect(within(dialog).getByText(new RegExp(refused.rejectionReason.slice(0, 20)))).toBeInTheDocument();
  expect(within(dialog).getByRole('button', { name: 'Enregistrer et renvoyer' })).toBeInTheDocument();
});

test('deletes a product after confirmation', async () => {
  const product = own()[0];
  renderAt(`/espace-fournisseur/produits?produit=${product.id}`);
  const dialog = await screen.findByRole('dialog', { name: `Modifier « ${product.name} »` }, SLOW);
  fireEvent.click(within(dialog).getByRole('button', { name: 'Supprimer' }));
  const confirm = await screen.findByRole('alertdialog', { name: `Supprimer « ${product.name} » ?` });
  fireEvent.click(within(confirm).getByRole('button', { name: 'Supprimer' }));
  expect(await screen.findByText('Produit supprimé')).toBeInTheDocument();
  expect(productById(product.id)).toBeUndefined();
});

test('a supplier not approved yet cannot add products', async () => {
  signInSupplier(getDb().suppliers.find((supplier) => supplier.status === 'PENDING').id);
  renderAt('/espace-fournisseur/produits?nouveau=1');
  expect(await screen.findByText(/dès que SoukPro aura validé votre compte/, {}, SLOW)).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Ajouter un produit' })).not.toBeInTheDocument();
  expect(screen.queryByRole('dialog', { name: 'Nouveau produit' })).not.toBeInTheDocument();
});
