import { PHOTOS } from './images';

// Photos a supplier can pick for a product (demo: no upload yet; the real
// API will take an image file). Grouped like the catalogue; `label` also
// serves as the image's alt text when the supplier gives none.
export const PRODUCT_PHOTO_GROUPS = [
  {
    label: 'Vêtements et mode',
    photos: [
      ['leatherJacket', 'Veste noire en simili cuir'],
      ['bomber', 'Veste bomber terracotta sur cintre'],
      ['foldedShirts', 'Trois chemises pliées sur un plateau en bois'],
      ['hoodie', 'Sweat à capuche gris porté de dos'],
      ['foldedTees', 'T-shirts unis pliés de plusieurs couleurs'],
      ['sweatshirt', 'Sweat blanc à col rond posé à plat'],
      ['knitPoncho', 'Poncho en maille écru sur cintre'],
      ['denimShirt', 'Chemise en jean à petits pois'],
      ['whiteTee', 'T-shirt blanc porté'],
      ['colorTees', 'T-shirts de couleur sur cintres'],
    ],
  },
  {
    label: 'Électronique et informatique',
    photos: [
      ['mouse', 'Souris sans fil grise'],
      ['headphones', 'Casque audio noir sur fond jaune'],
      ['laptop', 'Ordinateur portable ouvert sur un bureau'],
      ['keyboard', 'Clavier blanc sur un bureau en bois'],
      ['mechanicalKeyboard', 'Clavier mécanique beige'],
    ],
  },
  {
    label: 'Téléphonie',
    photos: [
      ['smartphone', 'Smartphone à écran clair sur une table'],
      ['carbonCase', 'Téléphone dans une coque effet carbone'],
      ['leatherCase', 'Coque noire en simili cuir texturé'],
      ['earbuds', 'Trois paires d’écouteurs sans fil dans leur boîtier'],
      ['smartwatch', 'Montre connectée à bracelet blanc'],
      ['charger', 'Chargeur secteur blanc et son câble'],
    ],
  },
  {
    label: 'Maison et déco',
    photos: [
      ['rug', 'Tapis à motifs traditionnels roulé'],
      ['candle', 'Bougie allumée dans un verre'],
      ['vases', 'Trois vases en céramique grise'],
      ['frames', 'Mur couvert de cadres assortis'],
      ['armchair', 'Fauteuil jaune dans un salon clair'],
      ['lamp', 'Lampe grise orientable'],
      ['pillow', 'Oreiller blanc sur fond jaune'],
      ['pottedPlant', 'Plante grasse dans un pot vert d’eau'],
    ],
  },
  {
    label: 'Beauté et soins',
    photos: [
      ['amberOil', 'Flacon d’huile ambrée'],
      ['cosmetics', 'Flacons de soins et galets'],
      ['bottles', 'Flacons blancs de shampooing'],
      ['cream', 'Tube de crème sur un drap blanc'],
      ['artisanSoap', 'Savons artisanaux et lavande'],
      ['makeup', 'Pinceaux, rouge à lèvres et poudres'],
    ],
  },
  {
    label: 'Accessoires',
    photos: [
      ['belt', 'Ceinture en cuir marron'],
      ['wallet', 'Portefeuille en cuir marron'],
      ['watch', 'Montre à cadran blanc tenue en main'],
      ['necklace', 'Collier de perles dans son écrin'],
      ['greyCap', 'Casquette grise en coton'],
      ['backpack', 'Sac à dos bleu marine'],
      ['whiteCap', 'Casquette blanche'],
    ],
  },
  {
    label: 'Fournitures professionnelles',
    photos: [
      ['officeChair', 'Chaise de bureau beige'],
      ['notebook', 'Cahier à spirale ouvert et stylo'],
      ['pen', 'Stylo bille sur fond bleu'],
      ['coloredPencils', 'Crayons de couleur alignés'],
      ['kraftBox', 'Boîte en carton kraft'],
      ['kraftBag', 'Sac en papier kraft avec anses'],
      ['gloves', 'Mains en gants nitrile bleus'],
      ['cleaningSpray', 'Pulvérisateur de nettoyant jaune'],
      ['gelPen', 'Stylo noir'],
      ['toiletPaper', 'Papier toilette'],
      ['binBags', 'Poubelle noire'],
    ],
  },
].map((group) => ({ ...group, photos: group.photos.map(([key, label]) => ({ id: PHOTOS[key], label })) }));

/** The description of a photo id, or ''. */
export const photoLabel = (id) =>
  PRODUCT_PHOTO_GROUPS.flatMap((group) => group.photos).find((photo) => photo.id === id)?.label ?? '';

/** Usual units of sale, suggested in the product form. */
export const UNIT_SUGGESTIONS = ['pièce', 'lot', 'carton', 'pack', 'boîte', 'paquet', 'bidon', 'sac', 'kit', 'bouteille'];
