import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { PageHeader } from 'components/layout/PageHeader';
import { Reveal } from 'components/motion';
import { Button, CheckCircleIcon, ClockIcon, Input, MapPinIcon, Select, Textarea } from 'components/ui';
import { useAuth } from 'context/AuthContext';
import { useToast } from 'context/ToastContext';
import { CONTACT_MESSAGE_MAX, CONTACT_PROFILES, CONTACT_SUBJECTS } from 'data/contact';
import { COMPANY } from 'data/infoPages';
import { ROUTES } from 'data/navigation';
import { zodResolver } from 'lib/zodResolver';
import { sendContactMessage } from 'services/contactService';
import { isEmail, isMoroccanPhone } from 'utils/validation';

const schema = z.object({
    name: z.string().trim().min(2, 'Indiquez votre nom.').max(80, '80 caractères au maximum.'),
    email: z.string().trim().refine(isEmail, 'Saisissez une adresse email valide (ex. nom@commerce.ma).'),
    phone: z
      .string()
      .trim()
      .refine((value) => !value || isMoroccanPhone(value), 'Saisissez un numéro marocain valide (ex. 06 12 34 56 78).'),
    profile: z.string().min(1, 'Indiquez qui vous êtes.'),
    subject: z.string().min(1, 'Choisissez un sujet.'),
    orderId: z.string().trim().max(30, '30 caractères au maximum.'),
    message: z.string().trim().min(10, 'Décrivez votre demande en quelques mots.').max(CONTACT_MESSAGE_MAX, `${CONTACT_MESSAGE_MAX} caractères au maximum.`),
});

const ROLE_PROFILE = { commercant: 'commercant', fournisseur: 'fournisseur' };

const defaultsFor = (user) => ({
  name: user?.name ?? '',
  email: user?.email ?? '',
  phone: user?.phone ?? '',
  profile: ROLE_PROFILE[user?.role] ?? '',
  subject: '',
  orderId: '',
  message: '',
});

const channels = [
  { icon: ClockIcon, label: 'Horaires', value: COMPANY.hours },
  { icon: MapPinIcon, label: 'Siège', value: 'Casablanca, Maroc' },
];

/** /contact: a message to the SoukPro team (visitors included), with the other ways to reach it. */
export default function ContactPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [sent, setSent] = useState(null);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: defaultsFor(user), mode: 'onTouched' });

  const subject = watch('subject');
  const message = watch('message');

  const submit = async (values) => {
    try {
      const { reference } = await sendContactMessage(values);
      setSent({ reference, email: values.email.trim() });
      reset(defaultsFor(user));
    } catch (error) {
      toast.danger('Envoi impossible', { description: error.message });
    }
  };

  return (
    <>
      <title>Nous contacter · SoukPro</title>
      <PageHeader
        breadcrumbs={[{ label: 'Accueil', to: ROUTES.home }, { label: 'Nous contacter' }]}
        title="Nous contacter"
        description="Une question sur une commande, un litige ou votre compte ? L’équipe SoukPro vous répond sous 24 h ouvrées."
      />

      <div className="container-page grid items-start gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:py-14">
        {sent ? (
          <Reveal scale className="rounded-card border border-line bg-surface-raised p-6 text-center shadow-card sm:p-10" role="status">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success-50 text-success-700">
              <CheckCircleIcon className="h-7 w-7" />
            </span>
            <h2 className="mt-5 text-h2 text-content">Message envoyé</h2>
            <p className="mt-2 text-body text-content-secondary">
              Merci ! Nous vous répondons à {sent.email} sous 24 h ouvrées. Référence de votre demande :{' '}
              <span className="font-semibold text-content">{sent.reference}</span>.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Button variant="outline" onClick={() => setSent(null)}>
                Envoyer un autre message
              </Button>
              <Button as={Link} to={ROUTES.home}>
                Retour à l’accueil
              </Button>
            </div>
          </Reveal>
        ) : (
          <form noValidate aria-label="Nous contacter" onSubmit={handleSubmit(submit)} className="flex flex-col gap-5 rounded-card border border-line bg-surface-raised p-5 shadow-card sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Nom" required autoComplete="name" maxLength={80} error={errors.name?.message} {...register('name')} />
              <Input label="Email" required type="email" autoComplete="email" error={errors.email?.message} {...register('email')} />
              <Input label="Téléphone" type="tel" autoComplete="tel" hint="Facultatif, si vous préférez être rappelé." error={errors.phone?.message} {...register('phone')} />
              <Select label="Vous êtes" required options={CONTACT_PROFILES} placeholder="Choisir" error={errors.profile?.message} {...register('profile')} />
              <Select label="Sujet" required options={CONTACT_SUBJECTS} placeholder="Choisir un sujet" error={errors.subject?.message} {...register('subject')} />
              {(subject === 'commande' || subject === 'litige') && (
                <Input label="N° de commande" placeholder="CMD-2612-0001" hint="Facultatif, il nous aide à retrouver la commande." error={errors.orderId?.message} {...register('orderId')} />
              )}
            </div>
            <Textarea label="Votre message" required rows={6} maxLength={CONTACT_MESSAGE_MAX} value={message} error={errors.message?.message} {...register('message')} />
            <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-small text-content-secondary">
                Vos données servent uniquement à vous répondre (voir la{' '}
                <Link to="/confidentialite" className="focus-ring rounded-sm font-semibold text-primary-700 hover:text-primary-800">
                  politique de confidentialité
                </Link>
                ).
              </p>
              <Button type="submit" size="lg" loading={isSubmitting} className="sm:shrink-0">
                Envoyer
              </Button>
            </div>
          </form>
        )}

        <aside className="flex flex-col gap-4">
          <div className="rounded-card border border-line bg-surface-raised p-5">
            <h2 className="text-label text-content">Autres moyens de nous joindre</h2>
            <dl className="mt-3 flex flex-col gap-3 text-small">
              <div>
                <dt className="text-content-muted">Email</dt>
                <dd>
                  <a href={`mailto:${COMPANY.email}`} className="focus-ring rounded-sm font-semibold text-primary-700 hover:text-primary-800">
                    {COMPANY.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-content-muted">Téléphone</dt>
                <dd>
                  <a href={`tel:${COMPANY.phone.replace(/\s/g, '')}`} className="focus-ring rounded-sm font-semibold text-primary-700 hover:text-primary-800">
                    {COMPANY.phone}
                  </a>
                </dd>
              </div>
              {channels.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-2">
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-content-muted" aria-hidden="true" />
                  <div>
                    <dt className="text-content-muted">{label}</dt>
                    <dd className="text-content">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
          <div className="rounded-card border border-line bg-surface-muted p-5">
            <h2 className="text-label text-content">Une question sur une commande ?</h2>
            <p className="mt-1 text-small text-content-secondary">Le plus rapide est d’écrire directement au fournisseur depuis la commande, dans votre espace.</p>
            <Link to={ROUTES.help} className="focus-ring mt-3 inline-block rounded-sm text-small font-semibold text-primary-700 hover:text-primary-800">
              Consulter le centre d’aide
            </Link>
          </div>
        </aside>
      </div>
    </>
  );
}
