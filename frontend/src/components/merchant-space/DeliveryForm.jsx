import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button, Input, Select } from 'components/ui';
import { useAuth } from 'context/AuthContext';
import { useToast } from 'context/ToastContext';
import { cities } from 'data/auth';
import { zodResolver } from 'lib/zodResolver';
import { getMyAccount, updateMyDelivery } from 'services/accountService';
import { isMoroccanPhone } from 'utils/validation';

const schema = z.object({
  address: z.string().trim().min(5, 'Indiquez l’adresse de livraison.').max(160, '160 caractères au maximum.'),
  city: z.string().min(1, 'Choisissez la ville de livraison.'),
  phone: z.string().trim().refine(isMoroccanPhone, 'Saisissez un numéro marocain valide (ex. 06 12 34 56 78).'),
});

const valuesOf = (account) => ({
  address: account?.delivery?.address ?? '',
  city: account?.delivery?.city ?? account?.city ?? '',
  phone: account?.delivery?.phone ?? account?.phone ?? '',
});

/** The merchant's usual delivery address, filled in at checkout. */
export function DeliveryForm() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({ resolver: zodResolver(schema), defaultValues: valuesOf(user), mode: 'onTouched' });

  // The session copy may be older than the account: read it once.
  useEffect(() => {
    let active = true;
    getMyAccount().then(
      (account) => active && reset(valuesOf(account)),
      () => {}
    );
    return () => {
      active = false;
    };
  }, [reset]);

  const city = watch('city');
  const cityOptions = city && !cities.some((option) => option.value === city) ? [{ value: city, label: city }, ...cities] : cities;

  const submit = async (values) => {
    try {
      const saved = await updateMyDelivery(values);
      updateUser(saved);
      reset(valuesOf(saved));
      toast.success('Adresse de livraison enregistrée', { description: 'Elle sera proposée à votre prochaine commande.' });
    } catch (error) {
      toast.danger('Enregistrement impossible', { description: error.message });
    }
  };

  return (
    <form noValidate aria-label="Adresse de livraison" onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Adresse" required autoComplete="street-address" maxLength={160} error={errors.address?.message} className="sm:col-span-2" {...register('address')} />
        <Select label="Ville" required options={cityOptions} placeholder="Choisir une ville" error={errors.city?.message} {...register('city')} />
        <Input label="Téléphone à la livraison" required type="tel" autoComplete="tel" error={errors.phone?.message} {...register('phone')} />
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
