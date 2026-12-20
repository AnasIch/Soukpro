import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from 'components/shadcn/dialog';
import { Button, Input, Select, Textarea } from 'components/ui';
import { useToast } from 'context/ToastContext';
import { zodResolver } from 'lib/zodResolver';
import { CATEGORY_GROUP_OPTIONS, createCategory, updateCategory } from 'services/categoryService';
import { validateCategoryName } from 'services/rules';
import { slugify } from 'utils/slug';

const DESCRIPTION_MAX = 300;

/** Same rules as the service (services/rules), checked as the admin types. */
const buildSchema = (categories, ignoreId) =>
  z.object({
    name: z.string().superRefine((name, context) => {
      const message = validateCategoryName(name, categories, ignoreId);
      if (message) context.addIssue({ code: 'custom', message });
    }),
    groupe: z.string().min(1, 'Choisissez une famille.'),
    description: z.string().trim().max(DESCRIPTION_MAX, `${DESCRIPTION_MAX} caractères au maximum.`),
  });

const emptyValues = { name: '', groupe: '', description: '' };

/**
 * Create or edit a category. `category`: the one to edit, or null to
 * create; `categories`: every category (for the unique name check).
 */
export function CategoryFormDialog({ open, onOpenChange, category, categories = [] }) {
  const toast = useToast();
  const editing = Boolean(category);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(buildSchema(categories, category?.id)),
    defaultValues: emptyValues,
    mode: 'onTouched',
  });

  useEffect(() => {
    if (open) {
      reset(category ? { name: category.name, groupe: category.groupe, description: category.description ?? '' } : emptyValues);
    }
  }, [open, category, reset]);

  const name = watch('name');
  const description = watch('description');

  const submit = async (values) => {
    try {
      const saved = editing ? await updateCategory(category.id, values) : await createCategory(values);
      toast.success(editing ? 'Catégorie modifiée' : 'Catégorie créée', { description: saved.name });
      onOpenChange(false);
    } catch (error) {
      if (error.code === 'duplicate_name') {
        setError('name', { message: error.message }, { shouldFocus: true });
      } else {
        toast.danger(editing ? 'Modification impossible' : 'Création impossible', { description: error.message });
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !isSubmitting && onOpenChange(next)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editing ? `Modifier « ${category.name} »` : 'Nouvelle catégorie'}</DialogTitle>
          <DialogDescription>
            {editing
              ? 'L’adresse de la catégorie sur le site ne change pas, même si vous la renommez.'
              : 'Elle apparaîtra aussitôt sur le site, dans sa famille.'}
          </DialogDescription>
        </DialogHeader>

        <form id="category-form" noValidate onSubmit={handleSubmit(submit)} className="mt-5 flex flex-col gap-4">
          <Input
            label="Nom"
            required
            autoComplete="off"
            maxLength={60}
            error={errors.name?.message}
            hint={!editing && name.trim().length >= 2 ? `Adresse : /categories/${slugify(name)}` : undefined}
            {...register('name')}
          />
          <Select
            label="Famille"
            required
            placeholder="Choisir une famille"
            options={CATEGORY_GROUP_OPTIONS}
            error={errors.groupe?.message}
            {...register('groupe')}
          />
          <Textarea
            label="Description"
            rows={3}
            maxLength={DESCRIPTION_MAX}
            value={description}
            hint="Affichée en tête de la page de la catégorie."
            error={errors.description?.message}
            {...register('description')}
          />
        </form>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            Annuler
          </Button>
          <Button type="submit" form="category-form" loading={isSubmitting}>
            {editing ? 'Enregistrer' : 'Créer la catégorie'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
