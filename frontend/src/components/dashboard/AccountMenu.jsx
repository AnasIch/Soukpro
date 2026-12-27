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
import { AUTH_ROUTES } from 'data/auth';
import { UserAvatar } from 'components/admin/UserAvatar';

/**
 * Topbar account menu: who is signed in, settings, public site, sign out.
 * `roleLabel`: shown under the name; `settingsTo`: the area's settings page.
 */
export function AccountMenu({ roleLabel, settingsTo }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const signOut = () => {
    navigate(AUTH_ROUTES.login, { replace: true, state: null });
    logout();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Compte de ${user.name}`}
        className="focus-ring flex items-center gap-2.5 rounded-control p-1 pe-2 transition-colors duration-fast hover:bg-muted"
      >
        <UserAvatar name={user.name} className="bg-primary text-content-inverse" />
        <span className="hidden text-start md:block">
          <span className="block text-small font-semibold leading-tight text-content">{user.name}</span>
          <span className="block text-meta leading-tight text-content-muted">{roleLabel}</span>
        </span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="text-small font-normal">
          <span className="block font-semibold text-content">{user.name}</span>
          <span className="block truncate text-content-muted">{user.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate(settingsTo)}>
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
