import { useEffect, useRef } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Breadcrumbs, Button, Checkbox, CreditCardIcon, EmptyState, Input, Select, Skeleton, Textarea, TruckIcon } from 'components/ui';
import { useAuth } from 'context/AuthContext';
import { useCart } from 'context/CartContext';
import { useToast } from 'context/ToastContext';
import { cities } from 'data/auth';
import { ROUTES } from 'data/navigation';
import { DEFAULT_PAYMENT_METHOD, PAYMENT_METHOD_ORDER, PAYMENT_METHODS } from 'data/payment';
import { useCartPreview } from 'hooks/useCartPreview';
import { useServiceQuery } from 'hooks/useServiceQuery';
import { zodResolver } from 'lib/zodResolver';
import { getMyAccount } from 'services/accountService';
import { placeOrder } from 'services/checkoutService';
import { ORDER_NOTE_MAX } from 'services/rules';
import { cn } from 'utils/cn';
import { formatPrice, formatQuantity } from 'utils/format';
import { isMoroccanPhone } from 'utils/validation';

const schema = z.object({
  address: z.string().trim().min(5, 'Indiquez l’adresse de livraison.').max(160, '160 caractères au maximum.'),
  city: z.string().min(1, 'Choisissez la ville de livraison.'),
  phone: z.string().trim().refine(isMoroccanPhone, 'Saisissez un numéro marocain valide (ex. 06 12 34 56 78).'),
  payment: z.enum(PAYMENT_METHOD_ORDER, { message: 'Choisissez un mode de paiement.' }),
  note: z.string().trim().max(ORDER_NOTE_MAX, `${ORDER_NOTE_MAX} caractères au maximum.`),
  saveDelivery: z.boolean(),
});

const paymentIcons = { ON_DELIVERY: TruckIcon, TRANSFER: CreditCardIcon };

const valuesOf = (account) => ({
  address: account.delivery?.address ?? '',
  city: account.delivery?.city ?? account.city ?? '',
  phone: account.delivery?.phone ?? account.phone ?? '',
  payment: DEFAULT_PAYMENT_METHOD,
  note: '',
  saveDelivery: !account.delivery,
});

/** The orders about to be sent: one per supplier. */
function OrderReview({ preview }) {
  return (
    <section aria-labelledby="checkout-review-title" className="flex flex-col gap-4 rounded-card border border-line bg-surface-raised p-5 shadow-card lg:sticky lg:top-24">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="checkout-review-title" className="text-h3 text-content">
          {preview.orderCount > 1 ? `${preview.orderCount} commandes` : 'Votre commande'}
        </h2>
        <Link to={ROUTES.cart} className="focus-ring rounded-sm text-small font-semibold text-primary-700 hover:text-primary-800">
          Modifier le panier
        </Link>
      </div>
      {preview.groups.map((group) => (
        <div key={group.supplier.id} className="border-t border-line pt-3">
          <p className="flex justify-between gap-3 text-label text-content">
            <span className="min-w-0 truncate">{group.supplier.name}</span>
            <span className="shrink-0 tabular-nums">{formatPrice(group.total)}</span>
          </p>
          <ul className="mt-1.5 flex flex-col gap-1 text-small text-content-secondary">
            {group.lines.map((line) => (
              <li key={line.productId} className="flex justify-between gap-3">
                <span className="min-w-0 truncate">
                  {formatQuantity(line, line.quantity)} · {line.name}
                </span>
                <span className="shrink-0 tabular-nums">{formatPrice(line.lineTotal)}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="flex items-baseline justify-between gap-3 border-t border-line pt-3">
        <span className="text-label text-content">Total HT</span>
        <span className="text-h3 font-bold tabular-nums text-content">{formatPrice(preview.total)}</span>
      </p>
      <p className="text-meta text-content-muted">Chaque fournisseur confirme sa commande, puis la prépare et la livre. Vous suivez tout depuis votre espace commerçant.</p>
    </section>
  );
}

/** /panier/commande: delivery, payment and note, then one order per supplier. Merchants only. */
export default function CheckoutPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user, updateUser } = useAuth();
  const { removeItems, lineCount } = useCart();
  const { data: preview, loading, error, reload, items } = useCartPreview();
  const account = useServiceQuery(getMyAccount);
  // Set once the orders are sent, so emptying the cart does not bounce back to /panier.
  const placed = useRef(false);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), mode: 'onTouched', defaultValues: { payment: DEFAULT_PAYMENT_METHOD, note: '', saveDelivery: false } });

  const loaded = Boolean(account.data);
  useEffect(() => {
    if (loaded) reset(valuesOf(account.data));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, reset]);

  if (lineCount === 0 && !placed.current) return <Navigate to={ROUTES.cart} replace />;

  const values = watch();
  const cityOptions = values.city && !cities.some((city) => city.value === values.city) ? [{ value: values.city, label: values.city }, ...cities] : cities;
  const blocked = preview && (preview.issueCount > 0 || preview.orderCount === 0);

  const submit = async (form) => {
    try {
      const delivery = { address: form.address, city: form.city, phone: form.phone };
      const result = await placeOrder({ items, delivery, payment: form.payment, note: form.note, saveDelivery: form.saveDelivery });
      placed.current = true;
      removeItems(preview.groups.flatMap((group) => group.lines.map((line) => line.productId)));
      if (form.saveDelivery) updateUser({ ...user, delivery: { address: form.address.trim().replace(/\s+/g, ' '), city: form.city, phone: form.phone.trim() } });
      navigate(ROUTES.orderPlaced, { replace: true, state: { orders: result.orders, total: result.total, payment: form.payment } });
    } catch (placeError) {
      if (placeError.code === 'cart_changed') {
        toast.danger('Votre panier a changé', { description: placeError.message });
        navigate(ROUTES.cart);
      } else {
        toast.danger('Commande impossible', { description: placeError.message });
      }
    }
  };

  let body;
  const failed = (error && !preview) || (account.error && !account.data);
  if (failed) {
    body = (
      <EmptyState
        tone="danger"
        title="La commande n’a pas pu être préparée"
        description={(error ?? account.error).message}
        action={
          <Button
            variant="outline"
            onClick={() => {
              reload();
              account.reload();
            }}
          >
            Réessayer
          </Button>
        }
        className="rounded-card border border-line bg-surface-raised"
      />
    );
  } else if (loading || !preview || !account.data) {
    body = (
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <Skeleton className="h-96 rounded-card" />
        <Skeleton className="h-72 rounded-card" />
      </div>
    );
  } else {
    body = (
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <form noValidate aria-label="Commande" onSubmit={handleSubmit(submit)} className="flex flex-col gap-6 rounded-card border border-line bg-surface-raised p-5 shadow-card sm:p-6">
          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="mb-3 text-h3 text-content">Livraison</legend>
            <Input
              label="Adresse de livraison"
              required
              autoComplete="street-address"
              maxLength={160}
              error={errors.address?.message}
              className="sm:col-span-2"
              {...register('address')}
            />
            <Select label="Ville" required options={cityOptions} placeholder="Choisir une ville" error={errors.city?.message} {...register('city')} />
            <Input label="Téléphone à la livraison" required type="tel" autoComplete="tel" error={errors.phone?.message} {...register('phone')} />
            <Checkbox className="sm:col-span-2" label="Enregistrer cette adresse pour mes prochaines commandes" {...register('saveDelivery')} />
          </fieldset>

          <fieldset>
            <legend className="mb-3 text-h3 text-content">Paiement</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {PAYMENT_METHOD_ORDER.map((method) => {
                const Icon = paymentIcons[method];
                const checked = values.payment === method;
                return (
                  <label
                    key={method}
                    className={cn(
                      'flex cursor-pointer gap-3 rounded-control border p-4 transition-colors duration-fast has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary',
                      checked ? 'border-primary bg-primary-50' : 'border-line hover:bg-surface-muted'
                    )}
                  >
                    <input type="radio" value={method} className="sr-only" {...register('payment')} />
                    <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', checked ? 'text-primary-700' : 'text-content-muted')} aria-hidden="true" />
                    <span>
                      <span className="block text-label text-content">{PAYMENT_METHODS[method].label}</span>
                      <span className="mt-0.5 block text-small text-content-secondary">{PAYMENT_METHODS[method].description}</span>
                    </span>
                  </label>
                );
              })}
            </div>
            {errors.payment && <p className="mt-2 text-small text-danger-700">{errors.payment.message}</p>}
          </fieldset>

          <Textarea
            label="Note pour le fournisseur"
            rows={3}
            maxLength={ORDER_NOTE_MAX}
            value={values.note}
            hint={preview.orderCount > 1 ? 'Facultatif. Envoyée à chacun de vos fournisseurs : horaires de réception, accès…' : 'Facultatif : horaires de réception, accès, précisions…'}
            error={errors.note?.message}
            {...register('note')}
          />

          <div className="flex flex-col gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-small text-content-secondary">
              En confirmant, {preview.orderCount > 1 ? `vos ${preview.orderCount} fournisseurs reçoivent leur commande` : 'le fournisseur reçoit votre commande'} et vous répond{preview.orderCount > 1 ? 'ent' : ''} rapidement.
            </p>
            <Button type="submit" size="lg" loading={isSubmitting} disabled={blocked} className="sm:shrink-0">
              Confirmer {preview.orderCount > 1 ? `les ${preview.orderCount} commandes` : 'la commande'} · {formatPrice(preview.total)}
            </Button>
          </div>
          {blocked && (
            <p role="alert" className="text-small text-danger-700">
              Certains produits ne peuvent plus être commandés.{' '}
              <Link to={ROUTES.cart} className="focus-ring rounded-sm font-semibold underline">
                Corriger le panier
              </Link>
            </p>
          )}
        </form>
        <OrderReview preview={preview} />
      </div>
    );
  }

  return (
    <>
      <title>Commander · SoukPro</title>
      <div className="border-b border-line bg-surface-raised">
        <div className="container-page py-4">
          <Breadcrumbs items={[{ label: 'Accueil', to: ROUTES.home }, { label: 'Panier', to: ROUTES.cart }, { label: 'Commande' }]} />
        </div>
      </div>
      <div className="container-page py-8 lg:py-12">
        <h1 className="text-h1 text-content">Finaliser la commande</h1>
        <p className="mt-1 text-body text-content-secondary">Pas de paiement en ligne : vous réglez le fournisseur à la livraison ou par virement.</p>
        <div className="mt-6">{body}</div>
      </div>
    </>
  );
}
