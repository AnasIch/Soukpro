import { render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from 'context/AuthContext';
import { ToastProvider } from 'context/ToastContext';
import { AppRoutes } from 'routes/AppRoutes';
import { DEMO_SUPPLIER, homeForRole, login } from 'services/authService';
import { resetDb } from 'services/mock/db';
import { clearSession, saveSession } from 'services/session';

jest.setTimeout(20000);
// The supplier space is lazy-loaded: the first render waits for the chunk.
const SLOW = { timeout: 8000 };

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </MemoryRouter>
  );

beforeEach(() => resetDb(new Date()));
afterEach(clearSession);

test('the demo supplier signs in and lands on the supplier space', async () => {
  const { user } = await login({ identifier: DEMO_SUPPLIER.email, password: DEMO_SUPPLIER.password });
  expect(user.role).toBe('fournisseur');
  expect(homeForRole(user.role)).toBe('/espace-fournisseur');
});

test('a supplier gets the supplier shell with its own navigation', async () => {
  const { user } = await login({ identifier: DEMO_SUPPLIER.email, password: DEMO_SUPPLIER.password });
  saveSession({ user }, true);
  renderAt('/espace-fournisseur/parametres');
  const nav = await screen.findByRole('navigation', { name: 'Espace fournisseur' }, SLOW);
  for (const label of ['Tableau de bord', 'Statistiques', 'Commandes', 'Mes produits', 'Mon entreprise', 'Paramètres']) {
    // "Commandes" also carries the count of new orders (e.g. "Commandes 2 en attente").
    expect(within(nav).getByRole('link', { name: new RegExp(`^${label}`) })).toBeInTheDocument();
  }
  expect(await screen.findByRole('heading', { level: 1, name: 'Paramètres' }, SLOW)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: `Compte de ${user.name}` })).toBeInTheDocument();
});

test('the supplier space is closed to other roles', async () => {
  saveSession({ user: { id: 'u-admin', role: 'admin', name: 'Salma Idrissi', email: 'admin@soukpro.ma' } }, true);
  renderAt('/espace-fournisseur');
  expect(await screen.findByRole('heading', { name: 'Accès refusé' }, SLOW)).toBeInTheDocument();
  expect(screen.getByText(/réservé aux fournisseurs/)).toBeInTheDocument();
});

test('an unknown address of the supplier space says the page does not exist', async () => {
  const { user } = await login({ identifier: DEMO_SUPPLIER.email, password: DEMO_SUPPLIER.password });
  saveSession({ user }, true);
  renderAt('/espace-fournisseur/inconnue');
  expect(await screen.findByRole('heading', { name: 'Page introuvable' }, SLOW)).toBeInTheDocument();
});
