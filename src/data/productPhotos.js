import { PHOTOS } from './images';

// Photos a supplier can pick for a product (demo: no upload yet; the real
// API will take an image file). Grouped like the catalogue; `label` also
// serves as the image's alt text when the supplier gives none.
export const PRODUCT_PHOTO_GROUPS = [
  {
    label: 'Huiles, condiments, épicerie',
    photos: [
      ['oliveOil', 'Bouteille d’huile d’olive'],
      ['amberOil', 'Flacon d’huile ambrée'],
      ['tomatoes', 'Tomates sur leur tige'],
      ['honey', 'Pot de miel'],
      ['citrus', 'Agrumes'],
      ['chickpeas', 'Pois chiches'],
      ['cannedShelf', 'Conserves en rayon'],
      ['spiceBowls', 'Bols d’épices'],
      ['spicesFlat', 'Épices en vrac'],
      ['spiceSpoons', 'Cuillères d’épices'],
    ],
  },
  {
    label: 'Thé, café, céréales',
    photos: [
      ['teaPot', 'Théière et tasse de thé'],
      ['teaBags', 'Sachets de thé'],
      ['coffeeBag', 'Sachet de café'],
      ['coffeeBeans', 'Grains de café'],
      ['rice', 'Riz'],
      ['wheat', 'Blé'],
      ['flour', 'Farine'],
      ['spaghetti', 'Spaghetti'],
      ['penne', 'Pâtes penne'],
    ],
  },
  {
    label: 'Boissons et produits laitiers',
    photos: [
      ['waterBottle', 'Bouteille d’eau'],
      ['orangeJuice', 'Jus d’orange'],
      ['sodaGlass', 'Verre de soda'],
      ['icedTea', 'Thé glacé'],
      ['milk', 'Bouteilles de lait'],
      ['yogurt', 'Yaourt'],
      ['butter', 'Beurre'],
      ['cheeseWheels', 'Meules de fromage'],
      ['eggs', 'Œufs'],
    ],
  },
  {
    label: 'Entretien, hygiène, cosmétique',
    photos: [
      ['cleaningSpray', 'Spray nettoyant'],
      ['lemonCleaner', 'Nettoyant au citron'],
      ['laundry', 'Lessive'],
      ['soapBars', 'Pains de savon'],
      ['toiletPaper', 'Papier toilette'],
      ['gloves', 'Gants de ménage'],
      ['cosmetics', 'Produits cosmétiques'],
      ['artisanSoap', 'Savon artisanal'],
      ['cream', 'Pot de crème'],
    ],
  },
  {
    label: 'Papeterie et emballage',
    photos: [
      ['notebook', 'Cahier'],
      ['coloredPencils', 'Crayons de couleur'],
      ['pen', 'Stylo'],
      ['schoolMarkers', 'Feutres'],
      ['backpack', 'Cartable'],
      ['kraftBox', 'Carton kraft'],
      ['kraftBag', 'Sac kraft'],
      ['binBags', 'Sacs poubelle'],
    ],
  },
].map((group) => ({ ...group, photos: group.photos.map(([key, label]) => ({ id: PHOTOS[key], label })) }));

/** The description of a photo id, or ''. */
export const photoLabel = (id) =>
  PRODUCT_PHOTO_GROUPS.flatMap((group) => group.photos).find((photo) => photo.id === id)?.label ?? '';

/** Usual units of sale, suggested in the product form. */
export const UNIT_SUGGESTIONS = ['carton', 'sac', 'bidon', 'boîte', 'paquet', 'bouteille', 'pack', 'lot', 'kg', 'pièce'];
