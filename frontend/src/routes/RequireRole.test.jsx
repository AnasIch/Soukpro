import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from 'context/AuthContext';
import { clearSession, saveSession } from 'services/session';
import { RequireRole } from './RequireRole';

function LoginProbe() {
  const location = useLocation();
  return <p>Connexion, retour vers {location.state?.from}</p>;
}

const renderAdmin = () =>
  render(
    <MemoryRouter initialEntries={['/admin/fournisseurs?fournisseur=x']}>
      <AuthProvider>
        <Routes>
          <Route path="/connexion" element={<LoginProbe />} />
          <Route
            path="/admin/*"
            element={
              <RequireRole role="admin">
                <p>Espace admin</p>
              </RequireRole>
            }
          />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );

afterEach(clearSession);

test('signed out: redirects to login and remembers the page', () => {
  renderAdmin();
  expect(screen.getByText('Connexion, retour vers /admin/fournisseurs?fournisseur=x')).toBeInTheDocument();
});

test('another role: shows the 403 page', () => {
  saveSession({ user: { id: 'u-m-01', role: 'commercant', name: 'Yassine Alaoui' } }, true);
  renderAdmin();
  expect(screen.getByRole('heading', { level: 1, name: 'Accès refusé' })).toBeInTheDocument();
  expect(screen.queryByText('Espace admin')).not.toBeInTheDocument();
});

test('admin: shows the page', () => {
  saveSession({ user: { id: 'u-admin', role: 'admin', name: 'Salma Idrissi' } }, true);
  renderAdmin();
  expect(screen.getByText('Espace admin')).toBeInTheDocument();
});
