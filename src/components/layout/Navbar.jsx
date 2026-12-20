import { useEffect, useId, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { Button, Dropdown, SearchBar, BellIcon, CartIcon, MenuIcon, XIcon } from 'components/ui';
import { useAuth } from 'context/AuthContext';
import { useCart } from 'context/CartContext';
import { ROUTES, mainNav } from 'data/navigation';
import { cn } from 'utils/cn';
import { duration, ease } from 'utils/motion';
import { Logo } from './Logo';
import { UtilityBar } from './UtilityBar';

// Product pages belong to the catalogue section.
const isActive = (item, pathname) => {
  if (item.end) return pathname === item.to;
  if (item.to === ROUTES.catalogue) return pathname.startsWith(ROUTES.catalogue) || pathname.startsWith('/products');
  return pathname.startsWith(item.to);
};

const initials = (name = '') =>
  name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

/** Signed-in user menu (mock session from AuthContext). */
function AccountMenu({ user, onLogout }) {
  return (
    <Dropdown
      align="end"
      className="ms-2 hidden sm:block"
      items={[{ label: 'Se déconnecter', onSelect: onLogout }]}
      trigger={({ ref, open, ...props }) => (
        <button
          ref={ref}
          type="button"
          {...props}
          aria-label={`Compte de ${user.name}`}
          className="focus-ring flex h-10 items-center gap-2 rounded-control ps-1 pe-2 hover:bg-surface-muted"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-meta font-semibold text-content-inverse" aria-hidden="true">
            {initials(user.name)}
          </span>
          <span className="hidden max-w-32 truncate text-label text-content xl:block">{user.name}</span>
        </button>
      )}
    />
  );
}

const navLinkClass =
  'focus-ring relative flex h-10 items-center rounded-control px-3 text-label transition-colors duration-fast';

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { lineCount } = useCart();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const menuId = useId();
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (y) => setScrolled(y > 8));

  // Close the mobile menu on navigation and on Escape.
  useEffect(() => setMenuOpen(false), [pathname, search]);
  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => event.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const runSearch = (query) => navigate(query ? ROUTES.search(query) : ROUTES.catalogue);

  const cartLabel = lineCount ? `Panier, ${lineCount} produit${lineCount > 1 ? 's' : ''}` : 'Panier, vide';

  return (
    <>
      <UtilityBar />
      <header
        className={cn(
          'sticky top-0 z-sticky border-b bg-surface-raised/95 backdrop-blur-md transition-shadow duration-base',
          scrolled ? 'border-line shadow-card' : 'border-line'
        )}
      >
        <div className="container-page flex h-16 items-center gap-3 lg:gap-8">
          <Logo />

          <nav aria-label="Navigation principale" className="hidden lg:block">
            <ul className="flex items-center gap-0.5">
              {mainNav.map((item) => {
                const active = isActive(item, pathname);
                return (
                  <li key={item.label}>
                    <Link
                      to={item.to}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        navLinkClass,
                        active ? 'text-content' : 'text-content-secondary hover:bg-surface-muted hover:text-content'
                      )}
                    >
                      {item.label}
                      {active && (
                        <motion.span
                          layoutId="navbar-active"
                          transition={{ duration: duration.slow, ease: ease.emphasized }}
                          className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-primary"
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <SearchBar
            key={pathname}
            showSubmit={false}
            onSearch={runSearch}
            placeholder="Rechercher un produit, une marque, un fournisseur…"
            className="ms-auto hidden max-w-md md:flex lg:ms-0 lg:flex-1"
          />

          <div className="ms-auto flex items-center gap-1 md:ms-0">
            <Button
              as={Link}
              to={ROUTES.notifications}
              variant="ghost"
              iconOnly
              aria-label="Notifications, 2 nouvelles"
              className="relative hidden sm:inline-flex"
            >
              <BellIcon className="h-5 w-5" />
              <span className="absolute end-2.5 top-2.5 h-2 w-2 rounded-full bg-accent ring-2 ring-surface-raised" aria-hidden="true" />
            </Button>
            <Button as={Link} to={ROUTES.cart} variant="ghost" iconOnly aria-label={cartLabel} className="relative">
              <CartIcon className="h-5 w-5" />
              <AnimatePresence>
                {lineCount > 0 && (
                  <motion.span
                    key={lineCount}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                    className="absolute end-1 top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-meta text-content-inverse"
                    aria-hidden="true"
                  >
                    {lineCount}
                  </motion.span>
                )}
              </AnimatePresence>
            </Button>
            {user ? (
              <AccountMenu user={user} onLogout={logout} />
            ) : (
              <Button as={Link} to={ROUTES.login} variant="primary" className="ms-2 hidden sm:inline-flex">
                Se connecter
              </Button>
            )}
            <Button
              variant="ghost"
              iconOnly
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="lg:hidden"
            >
              {menuOpen ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {menuOpen && (
            <motion.div
              id={menuId}
              key="mobile-menu"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: duration.slow, ease: ease.standard }}
              className="overflow-hidden border-t border-line lg:hidden"
            >
              <div className="container-page flex flex-col gap-4 py-4">
                <SearchBar onSearch={runSearch} placeholder="Rechercher un produit…" className="md:hidden" />
                <nav aria-label="Navigation mobile">
                  <ul className="flex flex-col">
                    {mainNav.map((item) => {
                      const active = isActive(item, pathname);
                      return (
                        <li key={item.label}>
                          <Link
                            to={item.to}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                              navLinkClass,
                              'h-12 text-body',
                              active ? 'bg-primary-50 text-primary-700' : 'text-content-secondary hover:bg-surface-muted'
                            )}
                          >
                            {item.label}
                          </Link>
                        </li>
                      );
                    })}
                    <li className="sm:hidden">
                      <Link to={ROUTES.notifications} className={cn(navLinkClass, 'h-12 text-body text-content-secondary')}>
                        Notifications
                      </Link>
                    </li>
                  </ul>
                </nav>
                {user ? (
                  <Button variant="outline" fullWidth onClick={logout}>
                    Se déconnecter ({user.name})
                  </Button>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    <Button as={Link} to={ROUTES.login} variant="outline" fullWidth>
                      Se connecter
                    </Button>
                    <Button as={Link} to={ROUTES.register} fullWidth>
                      Créer un compte
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
