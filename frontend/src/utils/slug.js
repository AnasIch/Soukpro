/** URL-safe slug: "Thé, Café & Sucre" → "the-cafe-sucre". */
export function slugify(text) {
  return String(text ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** `slugify(text)`, suffixed -2, -3… until it is not in `taken`. */
export function uniqueSlug(text, taken) {
  const base = slugify(text) || 'element';
  let slug = base;
  for (let n = 2; taken.includes(slug); n += 1) slug = `${base}-${n}`;
  return slug;
}
