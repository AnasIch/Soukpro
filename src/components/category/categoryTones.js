// Icon tints for category families (`tone` in data/categories.js). Static
// tint, plus the stronger color the icon shifts to when its card is hovered
// or focused. Every pair meets 3:1 for icons (accent uses navy, never white).
export const familyTones = {
  primary: {
    tint: 'bg-primary-50 text-primary-700',
    active: 'group-hover:bg-primary group-hover:text-content-inverse group-focus-within:bg-primary group-focus-within:text-content-inverse',
  },
  accent: {
    tint: 'bg-accent-50 text-accent-700',
    active: 'group-hover:bg-accent group-hover:text-navy group-focus-within:bg-accent group-focus-within:text-navy',
  },
  info: {
    tint: 'bg-info-50 text-info-700',
    active: 'group-hover:bg-info group-hover:text-content-inverse group-focus-within:bg-info group-focus-within:text-content-inverse',
  },
  success: {
    tint: 'bg-success-50 text-success-700',
    active: 'group-hover:bg-success group-hover:text-content-inverse group-focus-within:bg-success group-focus-within:text-content-inverse',
  },
};

export const toneOf = (tone) => familyTones[tone] ?? familyTones.primary;

/** "1 offre", "12 offres" */
export const offersLabel = (count) => `${count} offre${count > 1 ? 's' : ''}`;
/** "1 rayon", "4 rayons" */
export const rayonsLabel = (count) => `${count} rayon${count > 1 ? 's' : ''}`;
