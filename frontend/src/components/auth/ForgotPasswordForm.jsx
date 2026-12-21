import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { KeyRound, Mail, MailCheck } from 'lucide-react';
import { Button, Input } from 'components/ui';
import { useAuth } from 'context/AuthContext';
import { useToast } from 'context/ToastContext';
import { AUTH_ROUTES } from 'data/auth';
import { useForm } from 'hooks/useForm';
import { duration, ease } from 'utils/motion';
import { rules } from 'utils/validation';
import { AuthHeading, BackLink } from './AuthParts';

const schema = { email: [rules.required('Saisissez votre adresse email.'), rules.email()] };

const swap = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: ease.emphasized } },
  exit: { opacity: 0, y: -8, transition: { duration: duration.base } },
};

function IconBadge({ icon: Icon }) {
  return (
    <span className="mb-6 flex h-12 w-12 items-center justify-center rounded-card border border-line bg-primary-50 text-primary">
      <Icon className="h-6 w-6" aria-hidden="true" />
    </span>
  );
}

export function ForgotPasswordForm({ focusOnMount }) {
  const { requestPasswordReset } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const [status, setStatus] = useState('idle'); // idle | loading | sent
  const form = useForm({ email: location.state?.email ?? '' }, schema);

  const send = async ({ email }) => {
    setStatus('loading');
    await requestPasswordReset(email);
    setStatus('sent');
    toast.success('Email envoyé', { description: `Lien de réinitialisation envoyé à ${email}.` });
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <BackLink to={AUTH_ROUTES.login}>Retour à la connexion</BackLink>
      <AnimatePresence mode="wait" initial={false}>
        {status !== 'sent' ? (
          <motion.div key="request" {...swap}>
            <IconBadge icon={KeyRound} />
            <AuthHeading
              focusOnMount={focusOnMount}
              title="Mot de passe oublié ?"
              subtitle="Indiquez l'email de votre compte : nous vous enverrons un lien pour en choisir un nouveau."
            />
            <form ref={form.formRef} onSubmit={form.handleSubmit(send)} noValidate className="mt-8 space-y-5">
              <Input
                {...form.field('email')}
                type="email"
                label="Adresse email"
                autoComplete="email"
                placeholder="nom@entreprise.ma"
                leftIcon={<Mail />}
                disabled={status === 'loading'}
                required
              />
              <Button type="submit" size="lg" fullWidth loading={status === 'loading'}>
                {status === 'loading' ? 'Envoi…' : 'Envoyer le lien'}
              </Button>
            </form>
          </motion.div>
        ) : (
          <motion.div key="sent" {...swap}>
            <IconBadge icon={MailCheck} />
            <AuthHeading
              focusOnMount
              title="Vérifiez votre boîte mail"
              subtitle={`Si un compte existe pour ${form.values.email}, vous recevrez un lien valable 30 minutes. Pensez à vérifier vos courriers indésirables.`}
            />
            <div className="mt-8 space-y-3">
              <Button as={Link} to={AUTH_ROUTES.login} state={{ email: form.values.email }} size="lg" fullWidth>
                Retour à la connexion
              </Button>
              <Button
                variant="ghost"
                fullWidth
                onClick={() => toast.info('Email renvoyé', { description: form.values.email })}
              >
                Renvoyer l'email
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
