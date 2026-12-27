import { useEffect, useId, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { AlertTriangle, Clock, Info, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from 'components/shadcn/dialog';
import { Button, Input, Select, Textarea } from 'components/ui';
import { useToast } from 'context/ToastContext';
import { STOCK_OPTIONS } from 'data/catalogue';
import { photoLabel, UNIT_SUGGESTIONS } from 'data/productPhotos';
import { zodResolver } from 'lib/zodResolver';
import { needsReview } from 'services/rules';
import { createMyProduct, updateMyProduct } from 'services/supplierProductService';
import { formatDate, formatPrice, getPriceTiers } from 'utils/format';
import { PhotoPicker } from './PhotoPicker';

const DESCRIPTION_MAX = 1000;

/** Accepts both French comma ("4,5") and dot ("4.5") decimals, ignoring spaces. */
function parseNumberInput(value) {
  if (value === '' || value === null || value === undefined) return undefined;
  if (typeof value === 'number') return Number.isFinite(value) ? value : NaN;
  const normalized = String(value).trim().replace(/[\s\u00a0\u202f]+/g, '').replace(',', '.');
  if (!normalized) return undefined;
  return Number(normalized);
}

/** Same limits as services/rules cleanProductValues, checked as the supplier types. */
const schema = z.object({
  name: z.string().trim().min(3, 'Le nom doit faire au moins 3 caractères.').max(120, '120 caractères au maximum.'),
  category: z.string().min(1, 'Choisissez une catégorie.'),
  brand: z.string().trim().max(60, '60 caractères au maximum.'),
  unit: z.string().trim().min(1, 'Indiquez l’unité de vente.').max(30, '30 caractères au maximum.'),
  price: z.preprocess(
    parseNumberInput,
    z.number({ message: 'Indiquez un prix valide.' }).positive('Le prix doit être supérieur à 0 MAD.').max(1000000, 'Prix trop élevé.')
  ),
  minQuantity: z.preprocess(
    parseNumberInput,
    z
      .number({ message: 'Indiquez une quantité valide.' })
      .int('Un nombre entier, sans virgule.')
      .min(1, 'Au moins 1.')
      .max(10000, '10 000 au maximum.')
  ),
  stock: z.string().min(1, 'Choisissez l’état du stock.'),
  description: z.string().trim().max(DESCRIPTION_MAX, `${DESCRIPTION_MAX} caractères au maximum.`),
  photo: z.string().min(1, 'Choisissez une photo.'),
  alt: z.string(),
});

const emptyValues = { name: '', category: '', brand: '', unit: '', price: '', minQuantity: 1, stock: 'in_stock', description: '', photo: '', alt: '' };

const valuesOf = (product) => ({
  name: product.name,
  category: product.category,
  brand: product.brand ?? '',
  unit: product.unit,
  price: product.price,
  minQuantity: product.minQuantity,
  stock: product.stock,
  description: product.description ?? '',
  photo: product.photo,
  alt: product.alt ?? '',
});

/** Where the product stands, at the top of the edit form. */
function StatusNotice({ product }) {
  if (product.status === 'REJECTED') {
    const refused = [...(product.history ?? [])].reverse().find((step) => step.status === 'REJECTED');
    return (
      <div role="note" className="flex gap-3 rounded-control bg-danger-50 px-4 py-3 text-small text-danger-700">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p>
          <span className="font-semibold">Refusé par SoukPro{refused ? ` le ${formatDate(refused.at)}` : ''}.</span> Motif : {product.rejectionReason ?? refused?.reason ?? 'non précisé'}.
          <span className="mt-1 block">Corrigez puis enregistrez : le produit repartira en validation.</span>
        </p>
      </div>
    );
  }
  if (product.status === 'PENDING') {
    return (
      <div role="note" className="flex gap-3 rounded-control bg-accent-50 px-4 py-3 text-small text-accent-900">
        <Clock className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p>En attente de validation par SoukPro. Il apparaîtra sur le site dès qu’il sera publié ; vous pouvez encore le modifier.</p>
      </div>
    );
  }
  return (
    <div role="note" className="flex gap-3 rounded-control bg-muted px-4 py-3 text-small text-content-secondary">
      <Info className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <p>
        Le <strong className="font-semibold text-content">prix</strong>, la <strong className="font-semibold text-content">quantité minimum</strong> et le{' '}
        <strong className="font-semibold text-content">stock</strong> changent tout de suite sur le site. Toute autre modification renvoie le produit à la validation de SoukPro, et il est
        masqué en attendant.
      </p>
    </div>
  );
}

/**
 * Propose a product (`product` null) or edit one of the supplier's own.
 * `categories`: [{ value, label }]; `onDelete(product)`: shows a Supprimer
 * button when editing.
 */
export function ProductFormDialog({ open, onOpenChange, product, categories = [], onDelete }) {
  const toast = useToast();
  const unitsId = useId();
  const editing = Boolean(product);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: emptyValues, mode: 'onTouched' });

  useEffect(() => {
    if (open) reset(product ? valuesOf(product) : emptyValues);
  }, [open, product, reset]);

  const values = watch();
  const price = parseNumberInput(values.price);
  const minQuantity = parseNumberInput(values.minQuantity);
  const tiers = price > 0 && Number.isInteger(minQuantity) && minQuantity >= 1 ? getPriceTiers({ price, minQuantity }) : null;

  // A published product whose reviewed fields changed goes back to review.
  const willReview = useMemo(() => {
    if (!product) return false;
    if (product.status === 'REJECTED') return true;
    return product.status === 'PUBLISHED' && needsReview(valuesOf(product), { ...values, name: values.name?.trim(), brand: values.brand?.trim(), unit: values.unit?.trim().toLowerCase(), description: values.description?.trim() });
  }, [product, values]);

  const submit = async (form) => {
    // The image description follows the photo unless the supplier changed it.
    const alt = form.alt && form.photo === product?.photo ? form.alt : photoLabel(form.photo) || form.name;
    try {
      if (editing) {
        const { sentToReview } = await updateMyProduct(product.id, { ...form, alt });
        if (sentToReview) toast.info('Envoyé pour validation', { description: 'SoukPro vérifie vos modifications. Le produit est masqué en attendant.' });
        else toast.success('Produit enregistré', { description: 'Les changements sont visibles sur le site.' });
      } else {
        await createMyProduct({ ...form, alt });
        toast.success('Produit envoyé pour validation', { description: 'Il apparaîtra sur le site dès que SoukPro l’aura publié.' });
      }
      onOpenChange(false);
    } catch (error) {
      toast.danger(editing ? 'Enregistrement impossible' : 'Envoi impossible', { description: error.message });
    }
  };

  const submitLabel = !editing ? 'Envoyer pour validation' : willReview ? 'Enregistrer et renvoyer' : 'Enregistrer';

  return (
    <Dialog open={open} onOpenChange={(next) => !isSubmitting && onOpenChange(next)}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{editing ? `Modifier « ${product.name} »` : 'Nouveau produit'}</DialogTitle>
          <DialogDescription>
            {editing
              ? 'Les commandes déjà passées gardent le nom et le prix du jour où elles ont été passées.'
              : 'SoukPro vérifie chaque nouveau produit avant de le publier dans le catalogue.'}
          </DialogDescription>
        </DialogHeader>

        <form id="product-form" noValidate onSubmit={handleSubmit(submit)} className="mt-5 flex flex-col gap-5">
          {editing && <StatusNotice product={product} />}

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nom du produit"
              required
              autoComplete="off"
              maxLength={120}
              placeholder="Ex. Huile de tournesol – bidon 5 L"
              hint="Indiquez le conditionnement : carton de 12, sac de 25 kg…"
              error={errors.name?.message}
              className="sm:col-span-2"
              {...register('name')}
            />
            <Select label="Catégorie" required placeholder="Choisir une catégorie" options={categories} error={errors.category?.message} {...register('category')} />
            <Input label="Marque" autoComplete="off" maxLength={60} error={errors.brand?.message} {...register('brand')} />
          </div>

          <fieldset className="grid gap-4 sm:grid-cols-4">
            <legend className="mb-3 text-label text-content">Vente</legend>
            <Input label="Unité de vente" required list={unitsId} autoComplete="off" placeholder="carton" error={errors.unit?.message} {...register('unit')} />
            <datalist id={unitsId}>
              {UNIT_SUGGESTIONS.map((unit) => (
                <option key={unit} value={unit} />
              ))}
            </datalist>
            <Input label="Prix HT (MAD)" required type="text" inputMode="decimal" autoComplete="off" placeholder="Ex. 45,50" error={errors.price?.message} {...register('price')} />
            <Input label="Quantité minimum" required type="text" inputMode="numeric" autoComplete="off" placeholder="1" error={errors.minQuantity?.message} {...register('minQuantity')} />
            <Select label="Stock" required options={STOCK_OPTIONS} error={errors.stock?.message} {...register('stock')} />
            {tiers && (
              <p className="text-meta text-content-secondary sm:col-span-4" aria-live="polite">
                Prix dégressifs appliqués automatiquement : {formatPrice(tiers[0].price)} dès {tiers[0].from}, {formatPrice(tiers[1].price)} dès {tiers[1].from},{' '}
                {formatPrice(tiers[2].price)} dès {tiers[2].from} {values.unit?.trim() || 'unités'}.
              </p>
            )}
          </fieldset>

          <Textarea
            label="Description"
            rows={3}
            maxLength={DESCRIPTION_MAX}
            value={values.description}
            hint="Origine, composition, conditionnement, conservation…"
            error={errors.description?.message}
            {...register('description')}
          />

          <PhotoPicker
            required
            value={values.photo}
            error={errors.photo?.message}
            onChange={(id) => setValue('photo', id, { shouldValidate: true, shouldDirty: true })}
          />

          {editing && willReview && product.status === 'PUBLISHED' && (
            <p role="status" className="flex gap-2 rounded-control bg-accent-50 px-4 py-3 text-small text-accent-900">
              <Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              Ces modifications renverront le produit à la validation : il sera masqué du site jusqu’à sa publication.
            </p>
          )}
        </form>

        <DialogFooter className="sm:justify-between">
          {editing && onDelete ? (
            <Button variant="ghost" className="!text-danger-700 hover:!bg-danger-50" leftIcon={<Trash2 className="h-4 w-4" />} disabled={isSubmitting} onClick={() => onDelete(product)}>
              Supprimer
            </Button>
          ) : (
            <span />
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
              Annuler
            </Button>
            <Button type="submit" form="product-form" loading={isSubmitting}>
              {submitLabel}
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
