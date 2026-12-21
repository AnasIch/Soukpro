// Prepares a product photo chosen by a supplier: checks the file, then
// crops it to a centred square and compresses it (JPEG, 800 px), so it
// stays light. The demo keeps the result as a data: URL in the browser;
// the real API will receive the file and return its address.

export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const PHOTO_MAX_BYTES = 10 * 1024 * 1024;
const SIZE = 800;
const QUALITY = 0.82;

export class PhotoError extends Error {}

/** '' when `file` can be used, otherwise the reason (French). */
export function photoFileError(file) {
  if (!file) return 'Choisissez une image.';
  if (!PHOTO_TYPES.includes(file.type)) return 'Format non accepté : choisissez une photo JPG, PNG ou WebP.';
  if (file.size > PHOTO_MAX_BYTES) return 'Image trop lourde : 10 Mo au maximum.';
  return '';
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new PhotoError('Cette image ne peut pas être lue. Essayez une autre photo.'));
    };
    image.src = url;
  });
}

/** The photo as a square JPEG data: URL, or a PhotoError. */
export async function preparePhoto(file) {
  const message = photoFileError(file);
  if (message) throw new PhotoError(message);
  const image = await loadImage(file);
  if (image.naturalWidth < 300 || image.naturalHeight < 300) {
    throw new PhotoError('Image trop petite : 300 × 300 pixels au minimum, pour qu’elle reste nette.');
  }
  const side = Math.min(image.naturalWidth, image.naturalHeight);
  const output = Math.min(SIZE, side);
  const canvas = document.createElement('canvas');
  canvas.width = output;
  canvas.height = output;
  const context = canvas.getContext('2d');
  // White behind transparent PNGs (JPEG has no transparency).
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, output, output);
  context.drawImage(image, (image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2, side, side, 0, 0, output, output);
  return canvas.toDataURL('image/jpeg', QUALITY);
}
