import { useId, useRef, useState } from 'react';
import { Check, ImageUp, X } from 'lucide-react';
import { Button } from 'components/ui';
import { PRODUCT_PHOTO_GROUPS } from 'data/productPhotos';
import { cn } from 'lib/utils';
import { isUploadedPhoto, unsplash } from 'utils/images';
import { PHOTO_TYPES, preparePhoto } from 'utils/photoUpload';

/**
 * The product photo: the supplier sends its own (cropped to a square and
 * compressed in the browser) or picks one of the example images.
 * `value`: an uploaded photo (data: URL) or an example id; `onChange(value)`.
 */
export function PhotoPicker({ value, onChange, error, required }) {
  const id = useId();
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [showExamples, setShowExamples] = useState(() => Boolean(value) && !isUploadedPhoto(value));
  const uploaded = isUploadedPhoto(value);
  const errorId = `${id}-error`;
  const shownError = uploadError || error;

  const pick = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setBusy(true);
    setUploadError('');
    try {
      onChange(await preparePhoto(file));
    } catch (problem) {
      setUploadError(problem.message || 'Cette image ne peut pas être utilisée.');
    } finally {
      setBusy(false);
    }
  };

  const preview = value ? unsplash(value, { width: 160, height: 160 }) : null;

  return (
    <fieldset aria-describedby={shownError ? errorId : undefined}>
      <legend className="text-label text-content">
        Photo
        {required && (
          <span className="text-danger-700" aria-hidden="true">
            {' '}
            *
          </span>
        )}
      </legend>

      <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-control border border-dashed border-line-strong bg-surface-muted">
          {preview ? (
            <img src={preview.src} srcSet={preview.srcSet} alt="Aperçu du produit" width="112" height="112" className="h-full w-full object-cover" />
          ) : (
            <ImageUp className="h-8 w-8 text-content-muted" aria-hidden="true" />
          )}
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" leftIcon={<ImageUp className="h-4 w-4" />} loading={busy} onClick={() => inputRef.current?.click()}>
              {uploaded ? 'Changer de photo' : 'Envoyer ma photo'}
            </Button>
            {uploaded && (
              <Button variant="ghost" size="sm" leftIcon={<X className="h-4 w-4" />} onClick={() => onChange('')}>
                Retirer
              </Button>
            )}
          </div>
          <p className="text-meta text-content-muted">
            JPG, PNG ou WebP, 10 Mo au maximum. Elle sera recadrée en carré : placez le produit au centre, sur un fond uni.
          </p>
          <input
            ref={inputRef}
            type="file"
            accept={PHOTO_TYPES.join(',')}
            className="sr-only"
            tabIndex={-1}
            aria-label="Envoyer la photo du produit"
            onChange={pick}
          />
        </div>
      </div>

      {shownError && (
        <p id={errorId} role="alert" className="mt-2 text-small text-danger-700">
          {shownError}
        </p>
      )}

      <button
        type="button"
        aria-expanded={showExamples}
        onClick={() => setShowExamples((open) => !open)}
        className="focus-ring mt-4 rounded-inner text-small font-semibold text-primary-700 hover:underline"
      >
        {showExamples ? 'Masquer les images d’exemple' : 'Pas de photo sous la main ? Choisir une image d’exemple'}
      </button>

      {showExamples && (
        <div className="mt-3 flex max-h-72 flex-col gap-4 overflow-y-auto rounded-control border border-line p-3" role="radiogroup" aria-label="Images d’exemple">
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
                        onChange={() => {
                          setUploadError('');
                          onChange(photo.id);
                        }}
                        className="sr-only"
                        aria-label={photo.label}
                      />
                      <img src={image.src} srcSet={image.srcSet} alt="" width="96" height="96" loading="lazy" decoding="async" className="aspect-square w-full bg-muted object-cover" />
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
      )}
    </fieldset>
  );
}
