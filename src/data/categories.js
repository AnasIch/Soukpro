import { PHOTOS } from './images';

// Mock data: marketplace categories. Product counts are derived from the
// catalogue (see data/selectors.js), never stored here.
export const categories = [
  {
    slug: 'huiles-condiments',
    name: 'Huiles & Condiments',
    description: "Huiles d'olive et d'argan, concentrés, jus de citron : l'essentiel de la cuisine marocaine.",
    photo: PHOTOS.oliveOil,
    alt: "Bouteille d'huile d'olive et olives",
  },
  {
    slug: 'the-cafe-sucre',
    name: 'Thé, Café & Sucre',
    description: 'Thé vert gunpowder, cafés en grains et moulus, sachets et capsules pour cafés et épiceries.',
    photo: PHOTOS.teaPot,
    alt: 'Théière et tasse de thé',
  },
  {
    slug: 'epices-conserves',
    name: 'Épices & Conserves',
    description: 'Épices en vrac et en sachets, légumineuses, conserves et miels de producteurs.',
    photo: PHOTOS.spiceBowls,
    alt: "Bols d'épices colorées au marché",
  },
  {
    slug: 'entretien-hygiene',
    name: 'Entretien & Hygiène',
    description: 'Nettoyants, lessives, savons, papier et gants pour les commerces et collectivités.',
    photo: PHOTOS.cleaningSpray,
    alt: 'Main gantée tenant un pulvérisateur de nettoyant',
  },
  {
    slug: 'fournitures-scolaires',
    name: 'Fournitures scolaires',
    description: 'Cahiers, stylos, crayons et cartables en lots pour papeteries et librairies.',
    photo: PHOTOS.schoolMarkers,
    alt: 'Trousse remplie de feutres et de crayons',
  },
  {
    slug: 'boissons',
    name: 'Boissons',
    description: 'Eaux, jus, boissons gazeuses et thés glacés en packs et cartons.',
    photo: PHOTOS.smoothies,
    alt: 'Trois verres de jus de fruits colorés',
  },
  {
    slug: 'cereales-farines',
    name: 'Céréales & Farines',
    description: 'Farines, blé dur, riz et pâtes en sacs et cartons pour boulangeries et épiceries.',
    photo: PHOTOS.wheat,
    alt: 'Grains de blé',
  },
  {
    slug: 'produits-laitiers',
    name: 'Produits laitiers & Œufs',
    description: 'Lait UHT, lben, yaourts, beurre, fromages et œufs frais, livrés sous froid.',
    photo: PHOTOS.milk,
    alt: 'Lait versé dans un verre',
  },
  {
    slug: 'cosmetiques-soins',
    name: 'Cosmétiques & Soins',
    description: "Huile d'argan, savon noir, shampooings et crèmes de fabricants marocains.",
    photo: PHOTOS.cosmetics,
    alt: 'Flacons de soins naturels',
  },
  {
    slug: 'emballages-jetables',
    name: 'Emballages & Jetables',
    description: 'Boîtes et sacs kraft, sacs poubelle : tout pour emballer et livrer.',
    photo: PHOTOS.kraftBox,
    alt: 'Boîte en carton kraft',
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

export const getCategory = (slug) => categories.find((category) => category.slug === slug);
