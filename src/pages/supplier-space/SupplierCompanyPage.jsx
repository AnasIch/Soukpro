import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { ExternalLink } from 'lucide-react';
import { AdminPageHeader } from 'components/admin/AdminPageHeader';
import { SupplierCard } from 'components/supplier/SupplierCard';
import { Button, Card, Input, Select, Skeleton, StatusBadge, Textarea } from 'components/ui';
import { useToast } from 'context/ToastContext';
import { CITY_REGIONS, cities } from 'data/auth';
import { ROUTES } from 'data/navigation';
import { LOGO_COLORS, RESPONSE_TIMES } from 'data/supplierProfile';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { zodResolver } from 'lib/zodResolver';
import { cn } from 'lib/utils';
import { getMyCompany, updateMyCompany } from 'services/supplierCompanyService';
import { formatDate } from 'utils/format';
import { isMoroccanPhone } from 'utils/validation';

const DESCRIPTION_MAX = 600;
const THIS_YEAR = new Date().getFullYear();

const schema = z.object({
  name: z.string().trim().min(2, 'Le nom doit faire au moins 2 caractères.').max(80, '80 caractères au maximum.'),
  description: z.string().trim().max(DESCRIPTION_MAX, `${DESCRIPTION_MAX} caractères au maximum.`),
  city: z.string().min(1, 'Choisissez une ville.'),
  address: z.string().trim().max(160, '160 caractères au maximum.'),
  phone: z.string().trim().refine(isMoroccanPhone, 'Saisissez un numéro marocain valide (ex. 05 22 00 00 00).'),
  since: z.coerce.number({ message: 'Indiquez une année.' }).int('Une année, sans virgule.').min(1900, 'Après 1900.').max(THIS_YEAR, `Au plus ${THIS_YEAR}.`),
  responseTime: z.string().min(1, 'Choisissez un temps de réponse.'),
  logoColor: z.string().min(1),
});

const valuesOf = (company) => ({
  name: company.name,
  description: company.description ?? '',
  city: company.city,
  address: company.address ?? '',
  phone: company.phone ?? '',
  since: company.since ?? THIS_YEAR,
  responseTime: RESPONSE_TIMES.includes(company.responseTime) ? company.responseTime : '< 24 h',
  logoColor: LOGO_COLORS.some((color) => color.value === company.logoColor) ? company.logoColor : 'primary',
});

/** Where the registration stands, and the link to the public page once approved. */
function AccountStatusCard({ company }) {
  const approved = [...company.history].reverse().find((step) => step.status === 'APPROVED');
  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-label text-content">Statut du compte</h2>
      <div className="flex flex-wrap items-center gap-2">
        <StatusBadge kind="supplier" status={company.status} />
        {company.verified && <span className="text-meta text-success-700">Fournisseur vérifié</span>}
      </div>
      <p className="text-small text-content-secondary">
        {company.status === 'APPROVED'
          ? `Validé par SoukPro${approved ? ` le ${formatDate(approved.at)}` : ''}. Votre page et vos produits publiés sont visibles des commerçants.`
          : 'Demande en cours d’examen : votre page sera publiée dès la validation de votre compte.'}
      </p>
      {company.status === 'APPROVED' && (
        <Button as={Link} to={ROUTES.supplier(company.id)} variant="outline" size="sm" leftIcon={<ExternalLink className="h-4 w-4" />} className="self-start">
          Voir ma page publique
        </Button>
      )}
    </Card>
  );
}

/** /espace-fournisseur/entreprise: what the supplier's public page shows, with a live preview of its card. */
export default function SupplierCompanyPage() {
  const toast = useToast();
  const { data: company, loading, error, reload } = useServiceQuery(getMyCompany);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({ resolver: zodResolver(schema), mode: 'onTouched' });

  // Load the saved values once (and after a save), not on every refresh, so typing is never overwritten.
  const loaded = Boolean(company);
  useEffect(() => {
    if (loaded) reset(valuesOf(company));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, reset]);

  const values = watch();
  const cityOptions = company && !cities.some((city) => city.value === company.city) ? [{ value: company.city, label: company.city }, ...cities] : cities;

  const submit = async (form) => {
    try {
      const saved = await updateMyCompany(form);
      reset(valuesOf(saved));
      toast.success('Fiche entreprise enregistrée', { description: saved.status === 'APPROVED' ? 'Votre page publique est à jour.' : undefined });
    } catch (saveError) {
      if (saveError.code === 'duplicate_name') setError('name', { message: saveError.message }, { shouldFocus: true });
      else toast.danger('Enregistrement impossible', { description: saveError.message });
    }
  };

  const preview = company && {
    ...company,
    ...values,
    name: values.name?.trim() || company.name,
    productCount: company.productCounts.published,
  };

  return (
    <div className="flex flex-col gap-6">
      <title>Mon entreprise · Espace fournisseur SoukPro</title>
      <AdminPageHeader
        title="Mon entreprise"
        description="Les informations que les commerçants voient sur votre page fournisseur. L’adresse de votre page ne change pas si vous renommez l’entreprise."
      />

      {error && !company ? (
        <p role="alert" className="rounded-control bg-danger-50 px-4 py-3 text-small text-danger-700">
          Votre fiche n’a pas pu être chargée : {error.message}{' '}
          <button type="button" onClick={reload} className="focus-ring rounded-inner font-semibold underline">
            Réessayer
          </button>
        </p>
      ) : loading || !company ? (
        <Skeleton className="h-96 rounded-card" />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <Card as="form" noValidate aria-label="Fiche entreprise" onSubmit={handleSubmit(submit)} className="flex flex-col gap-6">
            <fieldset className="grid gap-4 sm:grid-cols-2">
              <legend className="mb-3 text-h3 text-content">Identité</legend>
              <Input label="Nom de l’entreprise" required autoComplete="organization" maxLength={80} error={errors.name?.message} className="sm:col-span-2" {...register('name')} />
              <Input
                label="En activité depuis"
                required
                type="number"
                inputMode="numeric"
                min="1900"
                max={THIS_YEAR}
                error={errors.since?.message}
                {...register('since')}
              />
              <div role="radiogroup" aria-label="Couleur du logo" className="flex flex-col gap-2">
                <span className="text-label text-content">Couleur du logo</span>
                <div className="flex flex-wrap gap-2">
                  {LOGO_COLORS.map((color) => (
                    <label
                      key={color.value}
                      className={cn(
                        'focus-ring flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-small has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary',
                        values.logoColor === color.value ? 'border-primary bg-primary-50 text-content' : 'border-line text-content-secondary'
                      )}
                    >
                      <input
                        type="radio"
                        className="sr-only"
                        value={color.value}
                        checked={values.logoColor === color.value}
                        onChange={() => setValue('logoColor', color.value, { shouldDirty: true })}
                      />
                      {color.label}
                    </label>
                  ))}
                </div>
              </div>
            </fieldset>

            <Textarea
              label="Présentation"
              rows={4}
              maxLength={DESCRIPTION_MAX}
              value={values.description}
              hint="Ce que vous vendez, depuis où vous livrez, vos points forts. Les deux premières lignes apparaissent dans la liste des fournisseurs."
              error={errors.description?.message}
              {...register('description')}
            />

            <fieldset className="grid gap-4 sm:grid-cols-2">
              <legend className="mb-3 text-h3 text-content">Coordonnées et service</legend>
              <Select
                label="Ville"
                required
                options={cityOptions}
                hint={values.city && CITY_REGIONS[values.city] ? `Région : ${CITY_REGIONS[values.city]}` : undefined}
                error={errors.city?.message}
                {...register('city')}
              />
              <Input label="Téléphone" required type="tel" autoComplete="tel" error={errors.phone?.message} {...register('phone')} />
              <Input
                label="Adresse"
                autoComplete="street-address"
                maxLength={160}
                hint="Connue de SoukPro, elle n’apparaît pas sur votre page publique."
                error={errors.address?.message}
                className="sm:col-span-2"
                {...register('address')}
              />
              <Select
                label="Temps de réponse habituel"
                required
                options={RESPONSE_TIMES.map((time) => ({ value: time, label: time.replace('<', 'Moins de') }))}
                hint="Affiché aux commerçants : « Répond en … »."
                error={errors.responseTime?.message}
                {...register('responseTime')}
              />
            </fieldset>

            <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
              <Button type="button" variant="ghost" disabled={!isDirty || isSubmitting} onClick={() => reset()}>
                Annuler les modifications
              </Button>
              <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
                Enregistrer
              </Button>
            </div>
          </Card>

          <aside className="flex flex-col gap-4 lg:sticky lg:top-24" aria-label="Compte et aperçu">
            <AccountStatusCard company={company} />
            <section aria-labelledby="preview-title" className="flex flex-col gap-2">
              <h2 id="preview-title" className="text-label text-content">
                Aperçu dans la liste des fournisseurs
              </h2>
              {/* A picture of the card, not a working link. */}
              <div inert>
                <SupplierCard supplier={preview} />
              </div>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}
