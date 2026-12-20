// Builds optimized Unsplash image URLs (Unsplash License: free to use, no
// attribution required). Returns src + srcSet for 1x and 2x screens.
const BASE = 'https://images.unsplash.com/photo-';

export function unsplash(id, { width, height, quality = 75 } = {}) {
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
