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

const renderAt = (path = '/espace-fournisseur/messages') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

beforeEach(() => {
  resetDb(new Date());
  const user = getDb().users.find((candidate) => candidate.supplierId === SUPPLIER_ID);
  saveSession({ user: { id: user.id, role: user.role, name: user.name, email: user.email, supplierId: SUPPLIER_ID } }, true);
});
afterEach(clearSession);

test('lists the conversations; opening an unread one marks it read', async () => {
  renderAt();
  const list = await screen.findByRole('list', { name: 'Conversations' }, SLOW);
  expect(within(list).getAllByRole('link')).toHaveLength(3);
  const nav = screen.getByRole('navigation', { name: 'Espace fournisseur' });
  expect(await within(nav).findByRole('link', { name: /Messages\s*2 non lus/ })).toBeInTheDocument();

  fireEvent.click(within(list).getByRole('link', { name: /Café Al Andalous/ }));
  expect(await screen.findByRole('log', { name: 'Messages avec Café Al Andalous' })).toHaveTextContent(/meilleur prix pour 50/);
  expect(await within(nav).findByRole('link', { name: /Messages\s*1 non lus/ })).toBeInTheDocument();
});

test('answers a merchant with Enter', async () => {
  renderAt('/espace-fournisseur/messages?conversation=conv-demo-inquiry');
  const box = await screen.findByRole('textbox', { name: 'Votre message à Café Al Andalous' }, SLOW);
  fireEvent.change(box, { target: { value: 'Bonjour, oui nous livrons à Fès le mardi.' } });
  fireEvent.keyDown(box, { key: 'Enter' });
  const log = screen.getByRole('log', { name: 'Messages avec Café Al Andalous' });
  expect(await within(log).findByText('Bonjour, oui nous livrons à Fès le mardi.')).toBeInTheDocument();
  expect(box).toHaveValue('');
  const conversation = getDb().conversations.find((item) => item.id === 'conv-demo-inquiry');
  expect(conversation.messages[conversation.messages.length - 1]).toMatchObject({ from: 'supplier' });
});

test('writes first on an order: the conversation opens and joins the list', async () => {
  const order = getDb().orders.find((item) => item.supplierId === SUPPLIER_ID && item.status === 'DELIVERED');
  renderAt(`/espace-fournisseur/messages?commande=${order.id}`);
  expect(await screen.findByText(/Aucun message pour le moment/, {}, SLOW)).toBeInTheDocument();
  fireEvent.change(screen.getByRole('textbox', { name: /Votre message à/ }), { target: { value: 'Merci pour votre commande !' } });
  fireEvent.click(screen.getByRole('button', { name: 'Envoyer' }));
  const list = screen.getByRole('list', { name: 'Conversations' });
  await waitFor(() => expect(within(list).getAllByRole('link')).toHaveLength(4));
  expect(getDb().conversations.some((item) => item.orderId === order.id)).toBe(true);
});

test('an order’s details lead to its conversation', async () => {
  const order = getDb().orders.find((item) => item.supplierId === SUPPLIER_ID && item.status === 'PENDING');
  renderAt(`/espace-fournisseur/commandes?commande=${order.id}`);
  const sheet = await screen.findByRole('dialog', { name: `Commande ${order.id}` }, SLOW);
  expect(within(sheet).getByRole('link', { name: 'Écrire au commerçant' })).toHaveAttribute('href', `/espace-fournisseur/messages?commande=${order.id}`);
});
