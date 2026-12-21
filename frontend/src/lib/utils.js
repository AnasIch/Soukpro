import { clsx } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// tailwind-merge only knows Tailwind's default scale. Without this list it
// would read `text-label` (a size here) as a color and drop it next to
// `text-content`, or keep two conflicting `rounded-*` classes. Keep these
// keys in step with tailwind.config.js.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      spacing: ['gutter', 'section', 'card'],
      borderRadius: ['control', 'card', 'modal', 'inner'],
      blur: ['glass', 'overlay'],
    },
    classGroups: {
      'font-size': [{ text: ['display', 'h1', 'h2', 'h3', 'body-lg', 'body', 'small', 'label', 'meta'] }],
      shadow: [{ shadow: ['control', 'card', 'card-hover', 'overlay', 'modal', 'glass'] }],
      tracking: [{ tracking: ['eyebrow'] }],
      z: [{ z: ['dropdown', 'sticky', 'modal', 'toast'] }],
      duration: [{ duration: ['fast', 'base', 'slow'] }],
      ease: [{ ease: ['standard', 'emphasized'] }],
      'max-w': [{ 'max-w': ['container', 'container-narrow'] }],
    },
  },
});

/**
 * Class names for the shadcn components and the admin area: joins like
 * utils/cn, then resolves Tailwind conflicts so a `className` passed in
 * wins over the component's own class for the same property.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
