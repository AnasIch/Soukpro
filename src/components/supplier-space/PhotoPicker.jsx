import { useId } from 'react';
import { Check } from 'lucide-react';
import { PRODUCT_PHOTO_GROUPS } from 'data/productPhotos';
import { cn } from 'lib/utils';
import { unsplash } from 'utils/images';

/**
 * Pick the product photo among the demo images (radio buttons shown as
 * thumbnails, grouped by family). `value`: the photo id; `onChange(id)`.
 */
export function PhotoPicker({ value, onChange, error, required }) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <fieldset aria-describedby={error ? errorId : undefined} aria-invalid={error ? true : undefined}>
      <legend className="text-label text-content">
        Photo
        {required && (
          <span className="text-danger-700" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </legend>
      <p className="mt-0.5 text-meta text-content-muted">Choisissez l’image la plus proche de votre produit. L’envoi de vos propres photos arrivera avec la version en ligne.</p>
      <div className="mt-3 flex max-h-72 flex-col gap-4 overflow-y-auto rounded-control border border-line p-3">
        {PRODUCT_PHOTO_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="text-meta font-semibold text-content-secondary">{group.label}</p>
            <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6">
              {group.photos.map((photo) => {
                const selected = photo.id === value;
                const image = unsplash(photo.id, { width: 96, height: 96 });
                return (
                  <label
                    key={photo.id}
                    className={cn(
                      'relative block cursor-pointer overflow-hidden rounded-inner ring-2 ring-transparent transition-shadow duration-fast has-[:focus-visible]:ring-primary',
                      selected && 'ring-primary'
                    )}
                  >
                    <input
                      type="radio"
                      name={`${id}-photo`}
                      value={photo.id}
                      checked={selected}
                      onChange={() => onChange(photo.id)}
                      className="sr-only"
                      aria-label={photo.label}
                    />
                    <img
                      src={image.src}
                      srcSet={image.srcSet}
                      alt=""
                      width="96"
                      height="96"
                      loading="lazy"
                      decoding="async"
                      className="aspect-square w-full bg-muted object-cover"
                    />
                    {selected && (
                      <span className="absolute end-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-content-inverse" aria-hidden="true">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 text-small text-danger-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}
