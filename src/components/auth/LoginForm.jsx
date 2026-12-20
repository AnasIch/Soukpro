import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Check, Mail } from 'lucide-react';
import { Button, Checkbox, Input, PasswordInput } from 'components/ui';
import { useAuth } from 'context/AuthContext';
import { useToast } from 'context/ToastContext';
import { AUTH_ROUTES } from 'data/auth';
import { useForm } from 'hooks/useForm';
import { DEMO_ACCOUNT } from 'services/authService';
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
      setTimeout(() => navigate(location.state?.from ?? '/', { replace: true }), SUCCESS_PAUSE_MS);
    } catch (error) {
      setErrorMessage(error.message);
      setStatus('error');
    }
  };

  const fillDemo = () => {
    form.setValue('identifier', DEMO_ACCOUNT.email);
    form.setValue('password', DEMO_ACCOUNT.password);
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

      <div className="mt-8 rounded-control border border-dashed border-line-strong bg-surface px-4 py-3 text-small text-content-secondary">
        <p>
          <span className="font-medium text-content">Démo :</span> {DEMO_ACCOUNT.email} · {DEMO_ACCOUNT.password}
        </p>
        <button type="button" onClick={fillDemo} className="focus-ring mt-1 rounded-sm font-medium text-primary-700 hover:underline">
          Remplir avec le compte de démo
        </button>
      </div>
    </div>
  );
}
