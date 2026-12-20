import {
  Amphora,
  Backpack,
  Bath,
  Coffee,
  CupSoda,
  GlassWater,
  House,
  Milk,
  PackageOpen,
  PencilRuler,
  ShoppingBasket,
  Soup,
  Sparkles,
  SprayCan,
  Wheat,
} from 'lucide-react';

// Mock data: marketplace categories ("rayons"), grouped into families.
// Single source of truth for the categories page, the home page section
// and the navbar menu. A category belongs to one family through `groupe`
// (a flat grouping, not a parent/child tree). Product counts are derived
// from the catalogue (see data/selectors.js), never stored here.
//   description:       longer text, category page header
//   shortDescription:  one line (≤ 70 characters), category cards
//   icon:              lucide-react icon, decorative

/** Families, in display order. `tone`: icon tint (see CategoryCard). */
export const CATEGORY_GROUPS = [
  {
    id: 'alimentation',
    label: 'Alimentation',
    description: "L'épicerie de base : huiles, épices, céréales et produits frais.",
    icon: ShoppingBasket,
    tone: 'accent',
    order: 1,
  },
  {
    id: 'boissons',
    label: 'Boissons',
    description: 'Thé, café et boissons fraîches pour cafés et épiceries.',
    icon: CupSoda,
    tone: 'primary',
    order: 2,
  },
  {
    id: 'maison-entretien',
    label: 'Maison et entretien',
    description: "Produits d'entretien et emballages pour le commerce au quotidien.",
    icon: House,
    tone: 'info',
    order: 3,
  },
  {
    id: 'hygiene-beaute',
    label: 'Hygiène et beauté',
    description: 'Soins et cosmétiques, dont des fabricants marocains.',
    icon: Bath,
    tone: 'success',
    order: 4,
  },
  {
    id: 'bureau-scolaire',
    label: 'Bureau et scolaire',
    description: 'Fournitures en lots pour papeteries et librairies.',
    icon: PencilRuler,
    tone: 'primary',
    order: 5,
  },
];

export const categories = [
  {
    slug: 'huiles-condiments',
    name: 'Huiles & Condiments',
    description: "Huiles d'olive et d'argan, concentrés, jus de citron : l'essentiel de la cuisine marocaine.",
    shortDescription: 'Huiles d\'olive et d\'argan, concentrés et jus de citron',
    groupe: 'alimentation',
    icon: Amphora,
  },
  {
    slug: 'the-cafe-sucre',
    name: 'Thé, Café & Sucre',
    description: 'Thé vert gunpowder, cafés en grains et moulus, sachets et capsules pour cafés et épiceries.',
    shortDescription: 'Thé vert, cafés en grains et moulus, sachets et capsules',
    groupe: 'boissons',
    icon: Coffee,
  },
  {
    slug: 'epices-conserves',
    name: 'Épices & Conserves',
    description: 'Épices en vrac et en sachets, légumineuses, conserves et miels de producteurs.',
    shortDescription: 'Épices en vrac, légumineuses, conserves et miels',
    groupe: 'alimentation',
    icon: Soup,
  },
  {
    slug: 'entretien-hygiene',
    name: 'Entretien & Hygiène',
    description: 'Nettoyants, lessives, savons, papier et gants pour les commerces et collectivités.',
    shortDescription: 'Nettoyants, lessives, savons, papier et gants',
    groupe: 'maison-entretien',
    icon: SprayCan,
  },
  {
    slug: 'fournitures-scolaires',
    name: 'Fournitures scolaires',
    description: 'Cahiers, stylos, crayons et cartables en lots pour papeteries et librairies.',
    shortDescription: 'Cahiers, stylos, crayons et cartables en lots',
    groupe: 'bureau-scolaire',
    icon: Backpack,
  },
  {
    slug: 'boissons',
    name: 'Boissons',
    description: 'Eaux, jus, boissons gazeuses et thés glacés en packs et cartons.',
    shortDescription: 'Eaux, jus, sodas et thés glacés en packs et cartons',
    groupe: 'boissons',
    icon: GlassWater,
  },
  {
    slug: 'cereales-farines',
    name: 'Céréales & Farines',
    description: 'Farines, blé dur, riz et pâtes en sacs et cartons pour boulangeries et épiceries.',
    shortDescription: 'Farines, blé dur, riz et pâtes en sacs et cartons',
    groupe: 'alimentation',
    icon: Wheat,
  },
  {
    slug: 'produits-laitiers',
    name: 'Produits laitiers & Œufs',
    description: 'Lait UHT, lben, yaourts, beurre, fromages et œufs frais, livrés sous froid.',
    shortDescription: 'Lait UHT, lben, yaourts, beurre, fromages et œufs frais',
    groupe: 'alimentation',
    icon: Milk,
  },
  {
    slug: 'cosmetiques-soins',
    name: 'Cosmétiques & Soins',
    description: "Huile d'argan, savon noir, shampooings et crèmes de fabricants marocains.",
    shortDescription: 'Huile d\'argan, savon noir, shampooings et crèmes',
    groupe: 'hygiene-beaute',
    icon: Sparkles,
  },
  {
    slug: 'emballages-jetables',
    name: 'Emballages & Jetables',
    description: 'Boîtes et sacs kraft, sacs poubelle : tout pour emballer et livrer.',
    shortDescription: 'Boîtes et sacs kraft, sacs poubelle et jetables',
    groupe: 'maison-entretien',
    icon: PackageOpen,
  },
];

// The six categories previewed on the home page, in this order.
export const POPULAR_CATEGORY_SLUGS = [
  'huiles-condiments',
  'the-cafe-sucre',
  'epices-conserves',
  'entretien-hygiene',
  'fournitures-scolaires',
  'boissons',
];

export const getCategoryGroup = (id) => CATEGORY_GROUPS.find((group) => group.id === id);

export const getCategory = (slug) => categories.find((category) => category.slug === slug);
