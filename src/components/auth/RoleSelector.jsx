import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { Button } from 'components/ui';
import { AUTH_ROUTES, roleOptions } from 'data/auth';
import { cn } from 'utils/cn';
import { AuthHeading, BackLink } from './AuthParts';
import { authIcons } from './authIcons';

function RoleCard({ option, selected, onSelect }) {
  const Icon = authIcons[option.icon];
  return (
    <label
      className={cn(
        'group relative flex cursor-pointer flex-col rounded-card border bg-surface-raised p-5 transition-[border-color,box-shadow,background-color] duration-base ease-standard',
        'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary-500 has-[:focus-visible]:ring-offset-2',
        selected ? 'border-primary bg-primary-50/40 shadow-card' : 'border-line hover:border-line-strong hover:shadow-card'
      )}
    >
      <input type="radio" name="role" value={option.id} checked={selected} onChange={() => onSelect(option.id)} className="sr-only" />
      <span
        className={cn(
          'flex h-11 w-11 items-center justify-center rounded-control transition-colors duration-base',
          selected ? 'bg-primary text-content-inverse' : 'bg-surface-muted text-content-secondary group-hover:text-primary'
        )}
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="mt-4 text-body font-semibold text-content">{option.title}</span>
      <span className="mt-1 text-small text-content-secondary">{option.description}</span>
      <ul className="mt-4 space-y-1.5 border-t border-line pt-3">
        {option.perks.map((perk) => (
          <li key={perk} className="flex items-center gap-2 text-meta text-content-secondary">
            <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
            {perk}
          </li>
        ))}
      </ul>
      <AnimatePresence>
        {selected && (
          <motion.span
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 500, damping: 28 }}
            className="absolute end-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-content-inverse"
            aria-hidden="true"
          >
            <Check className="h-3.5 w-3.5" strokeWidth={3} />
          </motion.span>
        )}
      </AnimatePresence>
    </label>
  );
}

/** First registration step: choose merchant or supplier. */
export function RoleSelector({ focusOnMount }) {
  const [role, setRole] = useState(null);
  const navigate = useNavigate();
  return (
    <div className="mx-auto w-full max-w-xl">
      <BackLink to={AUTH_ROUTES.login}>Retour à la connexion</BackLink>
      <AuthHeading
        focusOnMount={focusOnMount}
        title="Créer votre compte"
        subtitle="Choisissez votre profil. L'inscription est gratuite et sans engagement."
      />
      <fieldset className="mt-8">
        <legend className="sr-only">Type de compte</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          {roleOptions.map((option) => (
            <RoleCard key={option.id} option={option} selected={role === option.id} onSelect={setRole} />
          ))}
        </div>
      </fieldset>
      <Button
        size="lg"
        fullWidth
        className="mt-6"
        disabled={!role}
        onClick={() => navigate(`${AUTH_ROUTES.register}?profil=${role}`)}
        rightIcon={<ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />}
      >
        Continuer
      </Button>
      <p className="mt-6 text-center text-small text-content-secondary">
        Déjà un compte ?{' '}
        <Link to={AUTH_ROUTES.login} className="focus-ring rounded-sm font-semibold text-primary-700 hover:text-primary-800 hover:underline">
          Se connecter
        </Link>
      </p>
    </div>
  );
}
