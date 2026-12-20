import { ExternalLink, LogOut, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'components/shadcn/dropdown-menu';
import { useAuth } from 'context/AuthContext';
import { ADMIN_ROUTES } from 'data/adminNavigation';
import { AUTH_ROUTES } from 'data/auth';

const initials = (name = '') =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

/** Topbar account menu: who is signed in, settings, public site, sign out. */
export function AdminUserMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const signOut = () => {
    logout();
    navigate(AUTH_ROUTES.login, { replace: true });
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Compte de ${user.name}`}
        className="focus-ring flex items-center gap-2.5 rounded-control p-1 pe-2 transition-colors duration-fast hover:bg-muted"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-meta font-semibold text-content-inverse" aria-hidden="true">
          {initials(user.name)}
        </span>
        <span className="hidden text-start md:block">
          <span className="block text-small font-semibold leading-tight text-content">{user.name}</span>
          <span className="block text-meta leading-tight text-content-muted">Administrateur</span>
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="text-small font-normal">
          <span className="block font-semibold text-content">{user.name}</span>
          <span className="block truncate text-content-muted">{user.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate(ADMIN_ROUTES.settings)}>
          <Settings aria-hidden="true" />
          Paramètres
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => navigate('/')}>
          <ExternalLink aria-hidden="true" />
          Voir le site public
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onSelect={signOut}>
          <LogOut aria-hidden="true" />
          Se déconnecter
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
