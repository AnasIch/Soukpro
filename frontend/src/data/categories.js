import { House, Laptop, Package, Shirt, ShoppingBag, Smartphone, SprayCan } from 'lucide-react';
import { PHOTOS } from './images';

// Mock data: marketplace categories ("rayons"), grouped into families.
// Single source of truth for the categories page, the home page section
// and the navbar menu. A category belongs to one family through `groupe`
// (a flat grouping, not a parent/child tree). Product counts are derived
// from the catalogue (see data/selectors.js), never stored here.
//   description:       longer text, category page header
//   shortDescription:  one line (≤ 70 characters), category cards
//   icon:              lucide-react icon, decorative
//   photo:             Unsplash id, categories page cards (decorative)

/** Families, in display order. `tone`: icon tint (see CategoryCard). */
export const CATEGORY_GROUPS = [
  {
    id: 'mode-accessoires',
    label: 'Mode et accessoires',
    description: 'Prêt-à-porter, maroquinerie, montres et bijoux.',
    icon: Shirt,
    tone: 'primary',
    order: 1,
  },
  {
    id: 'high-tech',
    label: 'High-tech',
    description: 'Informatique, téléphonie et accessoires.',
    icon: Laptop,
    tone: 'info',
    order: 2,
  },
  {
    id: 'maison-beaute',
    label: 'Maison et beauté',
    description: 'Décoration, soins et cosmétiques.',
    icon: House,
    tone: 'accent',
    order: 3,
  },
  {
    id: 'professionnel',
    label: 'Professionnel',
    description: 'Bureau, emballage et entretien pour votre activité.',
    icon: Package,
    tone: 'success',
    order: 4,
  },
];

export const categories = [
  {
    slug: 'vetements-mode',
    name: 'Vêtements & Mode',
    description: "Vestes, chemises, t-shirts et sweats en lots pour boutiques de prêt-à-porter.",
    shortDescription: "Vestes, chemises, t-shirts et sweats en lots",
    groupe: 'mode-accessoires',
    icon: Shirt,
    photo: PHOTOS.clothingRail,
  },
  {
    slug: 'electronique-informatique',
    name: 'Électronique & Informatique',
    description: "Ordinateurs portables, claviers, souris et casques pour revendeurs et entreprises.",
    shortDescription: "Ordinateurs, claviers, souris et casques",
    groupe: 'high-tech',
    icon: Laptop,
    photo: PHOTOS.laptop,
  },
  {
    slug: 'telephonie-accessoires',
    name: 'Téléphonie & Accessoires',
    description: "Smartphones, coques, chargeurs, écouteurs et montres connectées pour boutiques de téléphonie.",
    shortDescription: "Smartphones, coques, chargeurs et écouteurs",
    groupe: 'high-tech',
    icon: Smartphone,
    photo: PHOTOS.smartphone,
  },
  {
    slug: 'maison-deco',
    name: 'Maison & Déco',
    description: "Tapis, luminaires, vases, bougies et petit mobilier pour magasins de décoration.",
    shortDescription: "Tapis, luminaires, vases, bougies et mobilier",
    groupe: 'maison-beaute',
    icon: House,
    photo: PHOTOS.vases,
  },
  {
    slug: 'beaute-soins',
    name: 'Beauté & Soins',
    description: "Huile d'argan, savons, shampooings, crèmes et maquillage, dont des fabricants marocains.",
    shortDescription: "Huile d'argan, savons, crèmes et maquillage",
    groupe: 'maison-beaute',
    icon: SprayCan,
    photo: PHOTOS.cosmetics,
  },
  {
    slug: 'accessoires-divers',
    name: 'Accessoires & Divers',
    description: "Maroquinerie, montres, bijoux, casquettes et sacs pour boutiques et bazars.",
    shortDescription: "Maroquinerie, montres, bijoux et sacs",
    groupe: 'mode-accessoires',
    icon: ShoppingBag,
    photo: PHOTOS.wallet,
  },
  {
    slug: 'fournitures-professionnelles',
    name: 'Fournitures Professionnelles',
    description: "Mobilier et fournitures de bureau, emballages et entretien pour les professionnels.",
    shortDescription: "Bureau, emballages et entretien pour les pros",
    groupe: 'professionnel',
    icon: Package,
    photo: PHOTOS.notebook,
  },
];

// The categories put forward (navbar menu), in this order.
export const POPULAR_CATEGORY_SLUGS = [
  'vetements-mode',
  'electronique-informatique',
  'telephonie-accessoires',
  'maison-deco',
  'beaute-soins',
  'accessoires-divers',
];

export const getCategoryGroup = (id) => CATEGORY_GROUPS.find((group) => group.id === id);

export const getCategory = (slug) => categories.find((category) => category.slug === slug);

/** Photo of a category, or undefined for one created by the admin. */
export const getCategoryPhoto = (slug) => getCategory(slug)?.photo;
