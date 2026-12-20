import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, CircleCheckBig } from 'lucide-react';
import { Button, Checkbox } from 'components/ui';
import { useAuth } from 'context/AuthContext';
import { useToast } from 'context/ToastContext';
import { AUTH_ROUTES, ROLES, registrationFields } from 'data/auth';
import { useForm } from 'hooks/useForm';
import { ease } from 'utils/motion';
import { rules } from 'utils/validation';
import { AuthHeading, BackLink, FormAlert } from './AuthParts';
import { RegisterField } from './RegisterFields';
import { RoleSwitch } from './RoleSwitch';

const fieldNames = [...new Set(Object.values(registrationFields).flat().map((field) => field.name))];
const initialValues = { ...Object.fromEntries(fieldNames.map((name) => [name, ''])), terms: false };

const ruleFor = {
  email: [rules.required('Saisissez votre email professionnel.'), rules.email()],
  phone: [rules.required('Saisissez votre numéro de téléphone.'), rules.phone()],
  password: [rules.required('Choisissez un mot de passe.'), rules.password()],
  confirmPassword: [rules.required('Confirmez votre mot de passe.'), rules.matches('password')],
  description: [rules.required('Décrivez votre activité en quelques mots.'), rules.minLength(20, '20 caractères minimum.')],
};

const schemaFor = (role) => ({
  ...Object.fromEntries(
    registrationFields[role].map((field) => [field.name, ruleFor[field.name] ?? [rules.required()]])
  ),
  terms: [rules.required("Vous devez accepter les conditions d'utilisation.")],
});

const copy = {
  [ROLES.merchant]: {
    title: 'Créer votre compte commerçant',
    subtitle: 'Accédez aux prix de gros de centaines de fournisseurs vérifiés.',
  },
  [ROLES.supplier]: {
    title: 'Créer votre compte fournisseur',
    subtitle: 'Publiez votre catalogue et recevez des commandes de tout le Maroc.',
  },
};

const fade = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35, ease: ease.emphasized } },
  exit: { opacity: 0, y: -6, transition: { duration: 0.15 } },
};

function RegisterSuccess({ role, user }) {
  return (
    <motion.div {...fade} className="text-center">
      <motion.span
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.1 }}
        className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-success-50 text-success"
      >
        <CircleCheckBig className="h-8 w-8" aria-hidden="true" />
      </motion.span>
      <AuthHeading
        focusOnMount
        title="Votre compte est créé"
        subtitle={
          role === ROLES.supplier
            ? `Merci ${user.name}. Notre équipe vérifie les informations de ${user.businessName} sous 48 h ; vous pouvez déjà vous connecter et préparer votre catalogue.`
            : `Bienvenue ${user.name} ! Connectez-vous pour commander auprès des fournisseurs SoukPro.`
        }
      />
      <Button as={Link} to={AUTH_ROUTES.login} state={{ email: user.email }} size="lg" fullWidth className="mt-8">
        Se connecter
      </Button>
    </motion.div>
  );
}

/** Merchant or supplier form; switching role keeps the fields both forms share. */
export function RegisterForm({ role, focusOnMount }) {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const schema = useMemo(() => schemaFor(role), [role]);
  const form = useForm(initialValues, schema);
  const [status, setStatus] = useState('idle'); // idle | loading | error | done
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);

  const switchRole = (next) => navigate(`${AUTH_ROUTES.register}?profil=${next}`, { replace: true });

  const onValid = async (values) => {
    setStatus('loading');
    try {
      const result = await register({ role, values });
      setUser(result.user);
      setStatus('done');
      toast.success('Inscription réussie', { description: `Compte créé pour ${result.user.email}.` });
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  };

  if (status === 'done') {
    return (
      <div className="mx-auto w-full max-w-md py-8">
        <RegisterSuccess role={role} user={user} />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      <BackLink to={AUTH_ROUTES.register}>Changer de profil</BackLink>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={role} {...fade}>
          <AuthHeading focusOnMount={focusOnMount} title={copy[role].title} subtitle={copy[role].subtitle} />
        </motion.div>
      </AnimatePresence>

      <div className="mt-6">
        <RoleSwitch value={role} onChange={switchRole} />
      </div>

      <form ref={form.formRef} onSubmit={form.handleSubmit(onValid)} noValidate className="mt-6" aria-busy={status === 'loading'}>
        <AnimatePresence>{status === 'error' && <div className="mb-5"><FormAlert key={error}>{error}</FormAlert></div>}</AnimatePresence>

        <AnimatePresence mode="wait" initial={false}>
          <motion.fieldset key={role} {...fade} disabled={status === 'loading'} className="grid gap-x-4 gap-y-5 sm:grid-cols-2">
            <legend className="sr-only">{copy[role].title}</legend>
            {registrationFields[role].map((config) => (
              <RegisterField key={config.name} config={config} form={form} />
            ))}
          </motion.fieldset>
        </AnimatePresence>

        <Checkbox
          className="mt-6"
          name="terms"
          checked={form.values.terms}
          onChange={(event) => form.setValue('terms', event.target.checked)}
          error={form.errors.terms}
          label={
            <>
              J'accepte les{' '}
              <Link to="/cgu" target="_blank" className="font-medium text-primary-700 underline-offset-2 hover:underline">
                conditions d'utilisation
              </Link>{' '}
              et la{' '}
              <Link to="/confidentialite" target="_blank" className="font-medium text-primary-700 underline-offset-2 hover:underline">
                politique de confidentialité
              </Link>
              .
            </>
          }
        />

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
          <Button
            as={Link}
            to={AUTH_ROUTES.login}
            variant="outline"
            size="lg"
            leftIcon={<ArrowLeft className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />}
          >
            Retour à la connexion
          </Button>
          <Button type="submit" size="lg" className="flex-1" loading={status === 'loading'}>
            {status === 'loading' ? 'Création du compte…' : 'Créer mon compte'}
          </Button>
        </div>
      </form>
    </div>
  );
}
