import { useEffect, useId, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Button, Dropdown, SearchBar, CartIcon, CheckIcon, ChevronDownIcon } from 'components/ui';
import { useAuth } from 'context/AuthContext';
import { useCart } from 'context/CartContext';
import { NotificationsMenu } from 'components/dashboard/NotificationsMenu';
import { adminArea } from 'data/adminNavigation';
import { ROLE_AREAS } from 'data/dashboardNavigation';
import { merchantArea } from 'data/merchantNavigation';
import { supplierArea } from 'data/supplierNavigation';
import { ROUTES, mainNav, utilityMessages } from 'data/navigation';
import { useClickOutside } from 'hooks/useClickOutside';
import { useMediaQuery } from 'hooks/useMediaQuery';
import { usePrefersReducedMotion } from 'hooks/usePrefersReducedMotion';
import { useScrolled } from 'hooks/useScrollFrame';
import { cn } from 'utils/cn';
import { duration, ease } from 'utils/motion';
import { CategoriesMenu } from './CategoriesMenu';
import { Logo } from './Logo';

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

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';
const MENU_EXIT_MS = 600; // matches the .site-header__menu transition

/** Each role's signed-in area: its notifications lead to its own pages. */
const AREAS = { admin: adminArea, fournisseur: supplierArea, commercant: merchantArea };

/** Signed-in user menu (mock session from AuthContext). */
function AccountMenu({ user, onLogout }) {
  const navigate = useNavigate();
  const items = [
    ...(ROLE_AREAS[user.role] ? [{ label: ROLE_AREAS[user.role].label, onSelect: () => navigate(ROLE_AREAS[user.role].to) }, { separator: true }] : []),
    { label: 'Se déconnecter', onSelect: onLogout },
  ];
  return (
    <Dropdown
      align="end"
      className="ms-2 hidden sm:block"
      items={items}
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

/**
 * Keeps the mobile menu mounted while it animates out. Returns
 * { mounted, shown }: `shown` flips one frame after mounting so the
 * opening transition has a closed state to start from.
 */
function useMenuPresence(open) {
  const reduceMotion = usePrefersReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      let inner;
      const outer = window.requestAnimationFrame(() => {
        inner = window.requestAnimationFrame(() => setShown(true));
      });
      return () => {
        window.cancelAnimationFrame(outer);
        window.cancelAnimationFrame(inner);
      };
    }
    setShown(false);
    if (reduceMotion) {
      setMounted(false);
      return undefined;
    }
    const timer = window.setTimeout(() => setMounted(false), MENU_EXIT_MS);
    return () => window.clearTimeout(timer);
  }, [open, reduceMotion]);

  return { mounted, shown };
}

const navLinkClass =
  'focus-ring relative flex h-10 items-center rounded-control px-3 text-label transition-colors duration-fast';

/**
 * Site header. Transparent at the top of the page; after 20px of scroll a
 * frosted surface fades in and the bar tightens (styles/motion.css, no
 * layout change). Below `lg` the burger morphs into an X and opens a
 * full-screen menu whose links stagger in; Tab stays inside the header
 * while it is open and Escape closes it.
 */
export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const scrolled = useScrolled(20);
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const { mounted: menuMounted, shown: menuShown } = useMenuPresence(menuOpen);
  const { lineCount } = useCart();
  const { user, logout } = useAuth();
  const userArea = user && AREAS[user.role];
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const menuId = useId();
  const headerRef = useRef(null);
  const toggleRef = useRef(null);
  const firstMenuLinkRef = useRef(null);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const categoriesId = useId();
  const categoriesToggleRef = useRef(null);
  const categoriesPanelRef = useRef(null);

  // Categories panel: closes on navigation, outside click and Escape.
  useEffect(() => setCategoriesOpen(false), [pathname, search]);
  useClickOutside(
    categoriesPanelRef,
    (event) => !categoriesToggleRef.current?.contains(event.target) && setCategoriesOpen(false),
    categoriesOpen
  );
  useEffect(() => {
    if (!categoriesOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setCategoriesOpen(false);
        categoriesToggleRef.current?.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [categoriesOpen]);

  // Close on navigation, and when the window grows to desktop width.
  useEffect(() => setMenuOpen(false), [pathname, search]);
  useEffect(() => {
    if (isDesktop) setMenuOpen(false);
  }, [isDesktop]);

  // While open: lock page scroll, focus the first link, trap Tab, Escape closes.
  useEffect(() => {
    if (!menuOpen) return undefined;
    const header = headerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    firstMenuLinkRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (event.key !== 'Tab' || !header) return;
      const focusables = Array.from(header.querySelectorAll(FOCUSABLE)).filter((el) => el.getClientRects().length > 0);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const runSearch = (query) => navigate(query ? ROUTES.search(query) : ROUTES.catalogue);

  const cartLabel = lineCount ? `Panier, ${lineCount} produit${lineCount > 1 ? 's' : ''}` : 'Panier, vide';

  let menuStep = 0;
  const nextStep = () => {
    menuStep += 1;
    return { '--d': menuStep };
  };

  return (
    <>
      <header
        ref={headerRef}
        className="site-header sticky top-0 z-sticky"
        data-scrolled={scrolled}
        data-menu-open={menuOpen}
      >
        <div className="site-header__surface" aria-hidden="true" />
        <div className="site-header__row container-page relative flex items-center gap-3 lg:gap-8">
          <Logo />

          <nav aria-label="Navigation principale" className="hidden lg:block">
            <ul className="flex items-center gap-0.5">
              {mainNav.map((item) => {
                const active = isActive(item, pathname);
                return (
                  <li key={item.label} className="flex items-center">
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
                          className="absolute inset-x-3 -bottom-3 h-0.5 rounded-full bg-primary"
                          aria-hidden="true"
                        />
                      )}
                    </Link>
                    {item.to === ROUTES.categories && (
                      <button
                        ref={categoriesToggleRef}
                        type="button"
                        onClick={() => setCategoriesOpen((open) => !open)}
                        aria-expanded={categoriesOpen}
                        aria-controls={categoriesId}
                        aria-label="Afficher les familles de catégories"
                        className="focus-ring -ms-2 flex h-10 w-8 items-center justify-center rounded-control text-content-secondary transition-colors duration-fast hover:bg-surface-muted hover:text-content"
                      >
                        <ChevronDownIcon
                          className={cn('h-4 w-4 transition-transform duration-base', categoriesOpen && 'rotate-180')}
                        />
                      </button>
                    )}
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
            {userArea && (
              <div className="hidden sm:block">
                <NotificationsMenu linkFor={userArea.notificationLink} />
              </div>
            )}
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
            <Link
              to={ROUTES.registerSupplier}
              className="focus-ring me-1 hidden rounded-control px-3 py-2 text-label text-content-secondary transition-colors duration-fast hover:bg-surface-muted hover:text-content xl:block"
            >
              Vendre sur SoukPro
            </Link>
            {user ? (
              <AccountMenu user={user} onLogout={logout} />
            ) : (
              <Button as={Link} to={ROUTES.login} variant="primary" className="ms-2 hidden sm:inline-flex">
                Se connecter
              </Button>
            )}
            <Button
              ref={toggleRef}
              variant="ghost"
              iconOnly
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls={menuId}
              aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
              className="lg:hidden"
            >
              <span className="burger" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </Button>
          </div>
          <AnimatePresence>
            {categoriesOpen && isDesktop && (
              <CategoriesMenu ref={categoriesPanelRef} id={categoriesId} onNavigate={() => setCategoriesOpen(false)} />
            )}
          </AnimatePresence>
        </div>

        {menuMounted && (
          <div
            id={menuId}
            data-open={menuShown}
            className="site-header__menu fixed inset-0 -z-10 overflow-y-auto bg-surface-raised lg:hidden"
          >
            <div className="container-page flex min-h-full flex-col gap-8 pb-10 pt-6">
              <div className="site-header__menu-item md:hidden" style={{ '--d': 0 }}>
                <SearchBar onSearch={runSearch} placeholder="Rechercher un produit…" />
              </div>
              <nav aria-label="Navigation mobile">
                <ul className="flex flex-col">
                  {mainNav.map((item, index) => {
                    const active = isActive(item, pathname);
                    return (
                      <li key={item.label} className="site-header__menu-item border-b border-line" style={nextStep()}>
                        <Link
                          ref={index === 0 ? firstMenuLinkRef : undefined}
                          to={item.to}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'focus-ring flex min-h-16 items-center justify-between rounded-control text-h2 transition-colors duration-fast',
                            active ? 'text-primary-700' : 'text-content hover:text-primary-700'
                          )}
                        >
                          {item.label}
                          {active && <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />}
                        </Link>
                      </li>
                    );
                  })}
                  {userArea && (
                    <li className="site-header__menu-item border-b border-line sm:hidden" style={nextStep()}>
                      <Link
                        to={userArea.home}
                        className="focus-ring flex min-h-16 items-center rounded-control text-h2 text-content hover:text-primary-700"
                      >
                        {userArea.label}
                      </Link>
                    </li>
                  )}
                </ul>
              </nav>
              <div className="site-header__menu-item mt-auto" style={nextStep()}>
                {user ? (
                  <div className="grid gap-3">
                    {ROLE_AREAS[user.role] && (
                      <Button as={Link} to={ROLE_AREAS[user.role].to} size="lg" fullWidth>
                        {ROLE_AREAS[user.role].label}
                      </Button>
                    )}
                    <Button variant="outline" size="lg" fullWidth onClick={logout}>
                      Se déconnecter ({user.name})
                    </Button>
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Button as={Link} to={ROUTES.login} variant="outline" size="lg" fullWidth>
                      Se connecter
                    </Button>
                    <Button as={Link} to={ROUTES.register} size="lg" fullWidth>
                      Créer un compte
                    </Button>
                  </div>
                )}
                <ul className="mt-6 space-y-2 text-small text-content-secondary">
                  {utilityMessages.map((message) => (
                    <li key={message} className="flex items-center gap-2">
                      <CheckIcon className="h-4 w-4 text-success-700" />
                      {message}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
