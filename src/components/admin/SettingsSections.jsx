import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button, Card, Checkbox, Input, PasswordInput } from 'components/ui';
import { PasswordStrength } from 'components/auth/RegisterFields';
import { useAuth } from 'context/AuthContext';
import { useToast } from 'context/ToastContext';
import { zodResolver } from 'lib/zodResolver';
import { cn } from 'lib/utils';
import { changeMyPassword, getMyAccount, updateMyProfile } from 'services/accountService';
import { getMockFailureRate, resetDemoData, setMockFailureRate } from 'services/api';
import { isEmail, isMoroccanPhone, rules } from 'utils/validation';
import { ConfirmDialog } from './ConfirmDialog';

const SIMULATED_FAILURE_RATE = 0.03;

/** A settings block: title and explanation on the start side, the content beside it from `lg`. */
export function SettingsSection({ id, title, description, tone, children }) {
  return (
    <section aria-labelledby={id} className="grid gap-4 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-8">
      <div>
        <h2 id={id} className={cn('text-h3', tone === 'danger' ? 'text-danger-700' : 'text-content')}>
          {title}
        </h2>
        {description && <p className="mt-1 text-small text-content-secondary">{description}</p>}
      </div>
      <Card className="min-w-0">{children}</Card>
    </section>
  );
}

// ── Profil ───────────────────────────────────────────────────────────────

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Saisissez votre nom complet.').max(80, '80 caractères au maximum.'),
  email: z.string().trim().refine(isEmail, 'Saisissez une adresse email valide (ex. nom@entreprise.ma).'),
  phone: z
    .string()
    .trim()
    .refine((value) => !value || isMoroccanPhone(value), 'Saisissez un numéro marocain valide (ex. 06 12 34 56 78).'),
});

const profileValues = (user) => ({ name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '' });

/** Name, email and phone of the signed-in admin. The email is also the login. */
export function ProfileForm() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({ resolver: zodResolver(profileSchema), defaultValues: profileValues(user), mode: 'onTouched' });

  // The session copy may lack the phone: read the account once.
  useEffect(() => {
    let active = true;
    getMyAccount().then(
      (account) => active && reset(profileValues(account)),
      () => {}
    );
    return () => {
      active = false;
    };
  }, [reset]);

  const submit = async (values) => {
    try {
      const saved = await updateMyProfile(values);
      updateUser(saved);
      reset(profileValues(saved));
      toast.success('Profil enregistré');
    } catch (error) {
      if (error.code === 'email_taken') setError('email', { message: error.message }, { shouldFocus: true });
      else toast.danger('Enregistrement impossible', { description: error.message });
    }
  };

  return (
    <form noValidate aria-label="Profil" onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Nom complet" required autoComplete="name" maxLength={80} error={errors.name?.message} className="sm:col-span-2" {...register('name')} />
        <Input
          label="Adresse email"
          type="email"
          required
          autoComplete="email"
          hint="Elle sert aussi à vous connecter."
          error={errors.email?.message}
          {...register('email')}
        />
        <Input label="Téléphone" type="tel" autoComplete="tel" placeholder="05 22 00 00 00" error={errors.phone?.message} {...register('phone')} />
      </div>
      <div className="flex flex-wrap justify-end gap-2">
        <Button type="button" variant="ghost" disabled={!isDirty || isSubmitting} onClick={() => reset()}>
          Annuler les modifications
        </Button>
        <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
          Enregistrer
        </Button>
      </div>
    </form>
  );
}

// ── Mot de passe ─────────────────────────────────────────────────────────

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Saisissez votre mot de passe actuel.'),
    newPassword: z.string().superRefine((value, context) => {
      const message = value ? rules.password()(value) : 'Choisissez un nouveau mot de passe.';
      if (message) context.addIssue({ code: 'custom', message });
    }),
    confirmPassword: z.string().min(1, 'Confirmez le nouveau mot de passe.'),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Les mots de passe ne correspondent pas.',
  })
  .refine((values) => !values.currentPassword || values.newPassword !== values.currentPassword, {
    path: ['newPassword'],
    message: 'Le nouveau mot de passe doit être différent de l’actuel.',
  });

const emptyPasswords = { currentPassword: '', newPassword: '', confirmPassword: '' };

/** Change the password: the current one is asked first. */
export function PasswordForm() {
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(passwordSchema), defaultValues: emptyPasswords, mode: 'onTouched' });

  const submit = async (values) => {
    try {
      await changeMyPassword(values);
      reset(emptyPasswords);
      toast.success('Mot de passe modifié', { description: 'Utilisez-le dès votre prochaine connexion.' });
    } catch (error) {
      if (error.code === 'wrong_password') setError('currentPassword', { message: error.message }, { shouldFocus: true });
      else toast.danger('Modification impossible', { description: error.message });
    }
  };

  return (
    <form noValidate aria-label="Mot de passe" onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
      <PasswordInput label="Mot de passe actuel" required autoComplete="current-password" error={errors.currentPassword?.message} {...register('currentPassword')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <PasswordInput
            label="Nouveau mot de passe"
            required
            autoComplete="new-password"
            hint="Au moins 8 caractères, dont une lettre et un chiffre."
            error={errors.newPassword?.message}
            {...register('newPassword')}
          />
          <PasswordStrength password={watch('newPassword')} />
        </div>
        <PasswordInput
          label="Confirmer le nouveau mot de passe"
          required
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
      </div>
      <div className="flex justify-end">
        <Button type="submit" loading={isSubmitting}>
          Changer le mot de passe
        </Button>
      </div>
    </form>
  );
}

// ── Données de démonstration (mock only) ─────────────────────────────────

/** Reset the demo database, and turn the simulated network failures on or off. */
export function DemoDataPanel() {
  const { updateUser } = useAuth();
  const toast = useToast();
  const [confirming, setConfirming] = useState(false);
  const [failures, setFailures] = useState(() => getMockFailureRate() > 0);

  const toggleFailures = (event) => {
    const on = event.target.checked;
    setMockFailureRate(on ? SIMULATED_FAILURE_RATE : 0);
    setFailures(on);
  };

  const reset = async () => {
    try {
      await resetDemoData();
      // The seed brings back the original profile of this admin.
      updateUser(await getMyAccount());
      toast.success('Données réinitialisées', { description: 'Comptes, catalogue et commandes sont revenus à leur état de départ.' });
    } catch (error) {
      toast.danger('Réinitialisation impossible', { description: error.message });
      throw error;
    }
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-prose">
          <p className="text-small font-semibold text-content">Réinitialiser les données</p>
          <p className="mt-0.5 text-small text-content-secondary">
            Efface tout ce qui a été créé ou modifié (comptes, décisions, catégories, produits, commandes, mots de passe) et
            recharge le jeu de démonstration de départ.
          </p>
        </div>
        <Button variant="danger" className="shrink-0" onClick={() => setConfirming(true)}>
          Réinitialiser
        </Button>
      </div>
      <div className="border-t border-border pt-5">
        <Checkbox
          checked={failures}
          onChange={toggleFailures}
          label={
            <>
              <span className="font-semibold text-content">Simuler des pannes réseau</span> : environ 3 % des chargements
              échouent, pour vérifier les messages d’erreur. Revient au réglage par défaut au rechargement de la page.
            </>
          }
        />
      </div>
      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Réinitialiser les données de démonstration ?"
        description="Toutes les modifications faites dans l’application seront perdues. Cette action est irréversible."
        confirmLabel="Réinitialiser"
        onConfirm={reset}
      />
    </div>
  );
}
