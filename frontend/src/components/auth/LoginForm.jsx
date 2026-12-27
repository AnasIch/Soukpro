import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Check, Mail } from 'lucide-react';
import { Button, Checkbox, Input, PasswordInput } from 'components/ui';
import { useAuth } from 'context/AuthContext';
import { useToast } from 'context/ToastContext';
import { AUTH_ROUTES } from 'data/auth';
import { ROLE_AREAS } from 'data/dashboardNavigation';
import { useForm } from 'hooks/useForm';
import { DEMO_ACCOUNT, DEMO_ADMIN, DEMO_SUPPLIER, homeForRole } from 'services/authService';
import { rules } from 'utils/validation';
import { AuthHeading, BackLink, FormAlert, GoogleButton, OrDivider } from './AuthParts';

// Pause on the "Connecté" state before leaving, so the success is seen.
const SUCCESS_PAUSE_MS = process.env.NODE_ENV === 'test' ? 0 : 700;

const schema = {
  identifier: [
    rules.required('Saisissez votre email ou votre identifiant.'),
    (value) => (value.includes('@') ? rules.email()(value) : ''),
  ],
  password: [rules.required('Saisissez votre mot de passe.')],
};

// Avoid sending a newly signed-in user into another role's private area (403).
function destinationFor(from, role) {
  if (!from || typeof from !== 'string') return homeForRole(role);
  const path = from.split('?')[0];
  const belongsToOtherRole = Object.entries(ROLE_AREAS).some(
    ([areaRole, area]) => areaRole !== role && (path === area.to || path.startsWith(`${area.to}/`))
  );
  return belongsToOtherRole ? homeForRole(role) : from;
}

export function LoginForm({ focusOnMount }) {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [status, setStatus] = useState('idle'); // idle | loading | success | error
  const [errorMessage, setErrorMessage] = useState('');
  const form = useForm({ identifier: location.state?.email ?? '', password: '', remember: true }, schema);

  const onValid = async (values) => {
    setStatus('loading');
    try {
      const user = await login(values);
      setStatus('success');
      toast.success(`Bienvenue, ${user.name.split(' ')[0]} !`, { description: 'Vous êtes connecté à SoukPro.' });
      setTimeout(() => navigate(destinationFor(location.state?.from, user.role), { replace: true }), SUCCESS_PAUSE_MS);
    } catch (error) {
      setErrorMessage(error.message);
      setStatus('error');
    }
  };

  const fillDemo = (account) => {
    form.setValue('identifier', account.email);
    form.setValue('password', account.password);
  };

  const busy = status === 'loading' || status === 'success';

  return (
    <div className="mx-auto w-full max-w-md">
      <BackLink to="/">Retour au site</BackLink>
      <AuthHeading
        focusOnMount={focusOnMount}
        title="Bienvenue sur SoukPro"
        subtitle="Connectez-vous pour retrouver vos fournisseurs, vos commandes et vos prix de gros."
      />

      <form ref={form.formRef} onSubmit={form.handleSubmit(onValid)} noValidate className="mt-8 space-y-5" aria-busy={busy}>
        <AnimatePresence>{status === 'error' && <FormAlert key={errorMessage}>{errorMessage}</FormAlert>}</AnimatePresence>

        <Input
          {...form.field('identifier')}
          label="Email ou identifiant"
          autoComplete="username"
          placeholder="nom@entreprise.ma"
          leftIcon={<Mail />}
          disabled={busy}
          required
        />
        <div>
          <PasswordInput {...form.field('password')} label="Mot de passe" autoComplete="current-password" disabled={busy} required />
          <div className="mt-3 flex items-center justify-between gap-4">
            <Checkbox
              name="remember"
              label="Se souvenir de moi"
              checked={form.values.remember}
              onChange={(event) => form.setValue('remember', event.target.checked)}
            />
            <Link
              to={AUTH_ROUTES.forgot}
              className="focus-ring shrink-0 rounded-sm text-small font-medium text-primary-700 hover:text-primary-800 hover:underline"
            >
              Mot de passe oublié ?
            </Link>
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={status === 'loading'}
          leftIcon={status === 'success' ? <Check className="h-5 w-5" aria-hidden="true" /> : undefined}
        >
          {status === 'loading' ? 'Connexion…' : status === 'success' ? 'Connecté' : 'Se connecter'}
        </Button>
      </form>

      <div className="mt-6 space-y-6">
        <OrDivider />
        <GoogleButton />
        <p className="text-center text-small text-content-secondary">
          Pas encore de compte ?{' '}
          <Link to={AUTH_ROUTES.register} className="focus-ring rounded-sm font-semibold text-primary-700 hover:text-primary-800 hover:underline">
            Créer un compte
          </Link>
        </p>
      </div>

      <div className="mt-8 grid gap-3 rounded-control border border-dashed border-line-strong bg-surface px-4 py-3 text-small text-content-secondary">
        <div>
          <p>
            <span className="font-medium text-content">Commerçant (démo) :</span> {DEMO_ACCOUNT.email} · {DEMO_ACCOUNT.password}
          </p>
          <button type="button" onClick={() => fillDemo(DEMO_ACCOUNT)} className="focus-ring mt-1 rounded-sm font-medium text-primary-700 hover:underline">
            Remplir avec le compte de démo
          </button>
        </div>
        <div className="border-t border-line pt-3">
          <p>
            <span className="font-medium text-content">Administrateur (démo) :</span> {DEMO_ADMIN.email} · {DEMO_ADMIN.password}
          </p>
          <button type="button" onClick={() => fillDemo(DEMO_ADMIN)} className="focus-ring mt-1 rounded-sm font-medium text-primary-700 hover:underline">
            Remplir avec le compte administrateur
          </button>
        </div>
        <div className="border-t border-line pt-3">
          <p>
            <span className="font-medium text-content">Fournisseur (démo) :</span> {DEMO_SUPPLIER.email} · {DEMO_SUPPLIER.password}
          </p>
          <button type="button" onClick={() => fillDemo(DEMO_SUPPLIER)} className="focus-ring mt-1 rounded-sm font-medium text-primary-700 hover:underline">
            Remplir avec le compte fournisseur
          </button>
        </div>
      </div>
    </div>
  );
}
