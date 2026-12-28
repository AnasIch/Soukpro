import { useEffect, useRef } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ForgotPasswordForm } from 'components/auth/ForgotPasswordForm';
import { LoginForm } from 'components/auth/LoginForm';
import { PromoPanel } from 'components/auth/PromoPanel';
import { RegisterForm } from 'components/auth/RegisterForm';
import { RoleSelector } from 'components/auth/RoleSelector';
import { Logo } from 'components/layout/Logo';
import { Button } from 'components/ui';
import { AUTH_ROUTES, ROLES } from 'data/auth';
import { useMediaQuery } from 'hooks/useMediaQuery';
import { authMotion } from 'utils/motion';

const TITLES = {
  login: 'Connexion',
  forgot: 'Mot de passe oublié',
  roles: 'Créer un compte',
  register: 'Inscription',
};

/** Which screen to show, from the URL: /connexion, /mot-de-passe-oublie, /inscription[?profil=…]. */
function useAuthScreen() {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const profile = params.get('profil');
  const role = Object.values(ROLES).includes(profile) ? profile : null;
  if (pathname.startsWith(AUTH_ROUTES.forgot)) return { mode: 'forgot', screen: 'forgot', role };
  if (pathname.startsWith(AUTH_ROUTES.register)) return { mode: 'register', screen: role ? 'register' : 'roles', role };
  return { mode: 'login', screen: 'login', role };
}

function AuthHeader({ mode }) {
  const toLogin = mode === 'register';
  return (
    <header className="flex items-center justify-between gap-4">
      <Logo className="invisible lg:visible" />
      <div className="flex items-center gap-3">
        <span className="hidden text-small text-content-secondary sm:inline lg:hidden xl:inline">
          {toLogin ? 'Déjà inscrit ?' : 'Nouveau sur SoukPro ?'}
        </span>
        <Button as={Link} to={toLogin ? AUTH_ROUTES.login : AUTH_ROUTES.register} variant="outline">
          {toLogin ? 'Se connecter' : 'Créer un compte'}
        </Button>
      </div>
    </header>
  );
}

/**
 * Split-screen authentication shell, mounted once for every auth route so
 * that moving between login, registration and password reset animates
 * instead of reloading:
 *  - desktop (lg+): the promo panel and the form panel trade sides
 *    (promo left for login, right for registration), using transforms only;
 *  - the form content leaves, then the new content follows the panel;
 *  - mobile/tablet: promo becomes a banner above the form; content crossfades.
 * The URL holds the state, so the browser back button steps back through it.
 */
export function AuthLayout() {
  const { mode, screen, role } = useAuthScreen();
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const promoOnRight = mode === 'register';
  const formPanelRef = useRef(null);

  // Direction of the content transition, from the previous side.
  const previousSide = useRef(promoOnRight);
  const kind = previousSide.current === promoOnRight ? 'same' : promoOnRight ? 'toRegister' : 'toLogin';
  useEffect(() => {
    previousSide.current = promoOnRight;
  }, [promoOnRight]);

  // Titles take focus after any screen change (not on first load).
  const firstScreen = useRef(screen);
  const hasNavigated = useRef(false);
  if (screen !== firstScreen.current) hasNavigated.current = true;
  const focusOnMount = hasNavigated.current;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    formPanelRef.current?.scrollTo?.({ top: 0 });
  }, [screen]);

  const promoScreen = screen === 'register' ? role : screen;
  // Physical left/right on purpose: the panels slide with translateX.
  const promoX = isDesktop && promoOnRight ? '100%' : '0%';
  const formX = isDesktop && !promoOnRight ? '100%' : '0%';

  let content;
  if (screen === 'login') content = <LoginForm focusOnMount={focusOnMount} />;
  else if (screen === 'forgot') content = <ForgotPasswordForm focusOnMount={focusOnMount} />;
  else if (screen === 'roles') content = <RoleSelector focusOnMount={focusOnMount} />;
  else content = <RegisterForm role={role} focusOnMount={focusOnMount} />;

  return (
    <div className="theme-public relative min-h-screen overflow-x-clip bg-surface-raised lg:h-screen lg:overflow-hidden">
      <title>{`${TITLES[screen]} · SoukPro`}</title>

      <motion.aside
        aria-label="SoukPro"
        className="relative h-52 sm:h-60 md:h-72 md:p-3 lg:absolute lg:inset-y-0 lg:left-0 lg:z-10 lg:h-auto lg:w-1/2 lg:p-4"
        initial={false}
        // Keyframes differ per side so they only replay when the side changes.
        animate={{ x: promoX, scale: isDesktop ? (promoOnRight ? [1, 0.97, 1] : [1, 0.965, 1]) : 1 }}
        transition={{ x: authMotion.panel, scale: authMotion.panelScale }}
      >
        <PromoPanel screen={promoScreen} />
      </motion.aside>

      <motion.main
        ref={formPanelRef}
        id="contenu"
        className="relative lg:absolute lg:inset-y-0 lg:left-0 lg:w-1/2 lg:overflow-y-auto"
        initial={false}
        animate={{ x: formX }}
        transition={authMotion.panel}
      >
        <div className="flex min-h-full flex-col px-5 py-5 sm:px-8 lg:px-12 lg:py-8 xl:px-16">
          <AuthHeader mode={mode} />
          <div className="flex flex-1 flex-col justify-center py-8 lg:py-12">
            <AnimatePresence mode="wait" initial={false} custom={kind}>
              <motion.div
                key={screen === 'register' ? 'register' : screen}
                custom={kind}
                variants={authMotion.content}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                {content}
              </motion.div>
            </AnimatePresence>
          </div>
          <p className="text-center text-meta text-content-muted">
            © {new Date().getFullYear()} SoukPro ·{' '}
            <Link to="/confidentialite" className="focus-ring rounded-sm hover:text-content">
              Confidentialité
            </Link>{' '}
            ·{' '}
            <Link to="/aide" className="focus-ring rounded-sm hover:text-content">
              Aide
            </Link>
          </p>
        </div>
      </motion.main>
    </div>
  );
}
