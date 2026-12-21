// Builds optimized Unsplash image URLs (Unsplash License: free to use, no
// attribution required). Returns src + srcSet for 1x and 2x screens.
// A photo a supplier uploaded is already a full address (a data: URL in the
// demo, an https URL from the API): it is returned as is.
const BASE = 'https://images.unsplash.com/photo-';

/** True when `photo` is an uploaded image (full address), not an Unsplash id. */
export const isUploadedPhoto = (photo) => /^(data:|https?:|blob:)/.test(String(photo ?? ''));

export function unsplash(id, { width, height, quality = 75 } = {}) {
  if (isUploadedPhoto(id)) return { src: id, srcSet: undefined };
  const url = (scale) => {
    const params = new URLSearchParams({
      w: String(width * scale),
      ...(height && { h: String(height * scale) }),
      fit: 'crop',
      q: String(quality),
      auto: 'format',
    });
    return `${BASE}${id}?${params}`;
  };
  return { src: url(1), srcSet: `${url(1)} 1x, ${url(2)} 2x` };
}
