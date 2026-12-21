import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from 'context/AuthContext';
import { AUTH_ROUTES } from 'data/auth';
import ForbiddenPage from 'pages/ForbiddenPage';

/**
 * Route guard. Signed out → login page, then back here after signing in.
 * Signed in with another role → 403 page. Renders `children` or the
 * nested routes (<Outlet />).
 */
export function RequireRole({ role, children }) {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to={AUTH_ROUTES.login} replace state={{ from: location.pathname + location.search }} />;
  }
  if (user.role !== role) return <ForbiddenPage role={role} />;
  return children ?? <Outlet />;
}
