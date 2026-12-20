import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CircleAlert } from 'lucide-react';
import googleLogo from 'assets/google-g.svg';
import { Button } from 'components/ui';
import { useToast } from 'context/ToastContext';

/**
 * Screen title (h1) and subtitle. With `focusOnMount`, the title takes
 * focus when the screen appears, so keyboard and screen-reader users land
 * on the new content after a transition.
 */
export function AuthHeading({ title, subtitle, focusOnMount = false, children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (focusOnMount) ref.current?.focus({ preventScroll: true });
  }, [focusOnMount]);
  return (
    <div>
      {children}
      <h1 ref={ref} tabIndex={-1} className="text-h1 text-content outline-none">
        {title}
      </h1>
      {subtitle && <p className="mt-2 text-body text-content-secondary">{subtitle}</p>}
    </div>
  );
}

/** "← Retour …" link above a title. */
export function BackLink({ to, children, onClick }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      className="focus-ring group mb-6 inline-flex items-center gap-1.5 rounded-sm text-small font-medium text-content-secondary transition-colors duration-fast hover:text-content"
    >
      <ArrowLeft className="h-4 w-4 transition-transform duration-base group-hover:-translate-x-0.5 rtl:rotate-180" aria-hidden="true" />
      {children}
    </Link>
  );
}

/** Form-level error with a short shake (transforms are skipped under reduced motion). */
export function FormAlert({ children }) {
  return (
    <motion.div
      role="alert"
      initial={{ opacity: 0, x: 0 }}
      animate={{ opacity: 1, x: [0, -6, 6, -4, 4, 0] }}
      transition={{ duration: 0.45 }}
      className="flex items-start gap-2.5 rounded-control border border-danger-200 bg-danger-50 px-3.5 py-3 text-small text-danger-700"
    >
      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </motion.div>
  );
}

export function OrDivider({ label = 'ou' }) {
  return (
    <div className="flex items-center gap-3 text-meta uppercase tracking-eyebrow text-content-muted" role="separator">
      <span className="h-px flex-1 bg-line" aria-hidden="true" />
      {label}
      <span className="h-px flex-1 bg-line" aria-hidden="true" />
    </div>
  );
}

/** Visual only: Google sign-in is not connected yet. */
export function GoogleButton({ children = 'Continuer avec Google' }) {
  const toast = useToast();
  return (
    <Button
      variant="outline"
      fullWidth
      leftIcon={<img src={googleLogo} alt="" width="18" height="18" className="h-[1.125rem] w-[1.125rem]" />}
      onClick={() =>
        toast.info('Connexion Google bientôt disponible', {
          description: 'Utilisez votre email et votre mot de passe en attendant.',
        })
      }
    >
      {children}
    </Button>
  );
}
