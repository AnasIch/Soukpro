import { PHOTOS } from './images';

// Mock data: wholesale catalogue. Prices in MAD excluding VAT, per unit of
// sale. `id` is also the URL segment (/products/:id).
//   stock: 'in_stock' | 'low' | 'out'
//   sales: units ordered over the last 30 days (popularity sort)
//   createdAt: date the offer was listed (newest sort)
const NBSP = ' ';

// [id, name, category, brand, supplierId, price, unit, minQuantity, stock,
//  rating, reviewCount, sales, createdAt, photo, alt, extras]
const rows = [
  // Huiles & Condiments
  ['huile-olive-extra-vierge-5l', `Huile d'olive extra vierge${NBSP}– bidon 5${NBSP}L`, 'huiles-condiments', 'Zitoun', 'huilerie-zitoun', 289, 'bidon', 10, 'in_stock', 4.8, 126, 940, '2026-09-14', PHOTOS.oliveOil, "Bouteille d'huile d'olive", { featured: true }],
  ['huile-olive-vierge-carton-12x1l', `Huile d'olive vierge${NBSP}– carton 12${NBSP}×${NBSP}1${NBSP}L`, 'huiles-condiments', 'Zitoun', 'huilerie-zitoun', 648, 'carton', 4, 'low', 4.6, 51, 310, '2026-11-02', PHOTOS.oliveOil, "Huile d'olive en bouteille"],
  ['huile-argan-alimentaire-1l', `Huile d'argan alimentaire${NBSP}– 1${NBSP}L`, 'huiles-condiments', 'Argania', 'argania-cosmetiques', 395, 'bouteille', 6, 'in_stock', 4.9, 44, 120, '2026-10-21', PHOTOS.amberOil, "Flacon d'huile ambrée"],
  ['jus-citron-concentre-carton-12', `Jus de citron concentré${NBSP}– carton 12${NBSP}×${NBSP}1${NBSP}L`, 'huiles-condiments', 'Saqia', 'derb-omar-distribution', 156, 'carton', 5, 'in_stock', 4.3, 29, 205, '2026-08-03', PHOTOS.citrus, 'Tranches de citrons et oranges'],
  ['concentre-tomate-carton-24', `Concentré de tomate${NBSP}– carton 24 boîtes`, 'huiles-condiments', 'Al Mizan', 'derb-omar-distribution', 198, 'carton', 10, 'in_stock', 4.5, 87, 760, '2026-07-11', PHOTOS.tomatoes, 'Tomates fraîches sur leur tige'],

  // Thé, Café & Sucre
  ['the-vert-gunpowder-1kg', `Thé vert gunpowder${NBSP}– sac 1${NBSP}kg`, 'the-cafe-sucre', 'Atay Sahara', 'comptoir-atay', 92, 'kg', 20, 'low', 4.7, 203, 1480, '2026-06-02', PHOTOS.teaPot, 'Théière en céramique et tasse de thé', { featured: true, unitPlural: 'kg' }],
  ['cafe-grains-torrefie-1kg', `Café en grains torréfié${NBSP}– 1${NBSP}kg`, 'the-cafe-sucre', 'Café Rif', 'comptoir-atay', 145, 'paquet', 10, 'in_stock', 4.6, 118, 820, '2026-09-28', PHOTOS.coffeeBag, 'Sachet de café en grains', { featured: true }],
  ['cafe-moulu-arabica-carton-20', `Café moulu arabica${NBSP}– carton 20${NBSP}×${NBSP}250${NBSP}g`, 'the-cafe-sucre', 'Café Rif', 'comptoir-atay', 520, 'carton', 3, 'in_stock', 4.5, 64, 290, '2026-11-18', PHOTOS.coffeeBeans, 'Grains de café torréfiés'],
  ['the-vert-sachets-boite-100', `Thé vert en sachets${NBSP}– boîte de 100`, 'the-cafe-sucre', 'Atay Sahara', 'comptoir-atay', 38, 'boîte', 24, 'in_stock', 4.4, 92, 1100, '2026-05-15', PHOTOS.teaBags, 'Tasse de thé et sachets'],
  ['the-noir-ceylan-500g', `Thé noir Ceylan${NBSP}– 500${NBSP}g`, 'the-cafe-sucre', 'Atay Sahara', 'derb-omar-distribution', 64, 'paquet', 12, 'out', 4.2, 23, 140, '2026-04-09', PHOTOS.teaCozy, 'Tasse de thé chaud et bougies'],
  ['cafe-expresso-chr-1kg', `Café expresso CHR${NBSP}– 1${NBSP}kg`, 'the-cafe-sucre', 'Café Rif', 'comptoir-atay', 168, 'paquet', 6, 'in_stock', 4.8, 76, 430, '2026-12-01', PHOTOS.cappuccinos, 'Deux cappuccinos avec motif en mousse'],

  // Épices & Conserves
  ['ras-el-hanout-500g', `Ras el hanout traditionnel${NBSP}– 500${NBSP}g`, 'epices-conserves', 'Bab Ftouh', 'epices-bab-ftouh', 68, 'sachet', 25, 'in_stock', 4.9, 156, 990, '2026-08-22', PHOTOS.spicesFlat, 'Épices variées disposées sur une table', { featured: true }],
  ['cumin-moulu-1kg', `Cumin moulu${NBSP}– 1${NBSP}kg`, 'epices-conserves', 'Bab Ftouh', 'epices-bab-ftouh', 84, 'kg', 10, 'in_stock', 4.7, 61, 540, '2026-10-05', PHOTOS.spiceSpoons, "Cuillères remplies d'épices moulues", { unitPlural: 'kg' }],
  ['assortiment-epices-vrac-5kg', `Assortiment d'épices en vrac${NBSP}– 5${NBSP}kg`, 'epices-conserves', 'Bab Ftouh', 'epices-bab-ftouh', 310, 'lot', 2, 'low', 4.8, 33, 95, '2026-11-25', PHOTOS.spiceBowls, "Bols d'épices colorées"],
  ['pois-chiches-conserve-carton-24', `Pois chiches en conserve${NBSP}– carton 24${NBSP}×${NBSP}400${NBSP}g`, 'epices-conserves', 'Al Mizan', 'derb-omar-distribution', 172, 'carton', 8, 'in_stock', 4.3, 48, 380, '2026-03-30', PHOTOS.chickpeas, 'Bol de pois chiches'],
  ['conserves-legumes-carton-24', `Légumes en conserve assortis${NBSP}– carton 24`, 'epices-conserves', 'Al Mizan', 'derb-omar-distribution', 214, 'carton', 6, 'in_stock', 4.1, 19, 160, '2026-02-17', PHOTOS.cannedShelf, 'Rayon de conserves en épicerie'],
  ['miel-euphorbe-1kg', `Miel d'euphorbe${NBSP}– pot 1${NBSP}kg`, 'epices-conserves', 'Bab Ftouh', 'epices-bab-ftouh', 240, 'pot', 6, 'low', 4.9, 71, 210, '2026-10-30', PHOTOS.honey, 'Cuillère à miel au-dessus d’un pot'],

  // Céréales & Farines
  ['riz-long-grain-25kg', `Riz long grain${NBSP}– sac 25${NBSP}kg`, 'cereales-farines', 'Souss Agro', 'souss-agro-negoce', 340, 'sac', 5, 'in_stock', 4.2, 40, 610, '2026-07-19', PHOTOS.rice, 'Grains de riz long', { featured: true }],
  ['farine-ble-tendre-25kg', `Farine de blé tendre${NBSP}– sac 25${NBSP}kg`, 'cereales-farines', 'Gharb', 'minoterie-du-gharb', 210, 'sac', 10, 'out', 4.6, 132, 1250, '2026-05-08', PHOTOS.flour, 'Sac de farine et tamis', { featured: true }],
  ['ble-dur-50kg', `Blé dur${NBSP}– sac 50${NBSP}kg`, 'cereales-farines', 'Gharb', 'minoterie-du-gharb', 290, 'sac', 10, 'in_stock', 4.4, 27, 300, '2026-09-02', PHOTOS.wheat, 'Grains de blé'],
  ['spaghetti-carton-20', `Spaghetti${NBSP}– carton 20${NBSP}×${NBSP}500${NBSP}g`, 'cereales-farines', 'Dalia', 'derb-omar-distribution', 118, 'carton', 10, 'in_stock', 4.3, 58, 870, '2026-11-11', PHOTOS.spaghetti, 'Spaghetti et pâtes sèches'],
  ['penne-carton-20', `Penne rigate${NBSP}– carton 20${NBSP}×${NBSP}500${NBSP}g`, 'cereales-farines', 'Dalia', 'souss-agro-negoce', 122, 'carton', 10, 'low', 4.0, 14, 240, '2026-12-04', PHOTOS.penne, 'Assiette de penne'],

  // Boissons
  ['eau-minerale-1-5l-pack-6', `Eau minérale naturelle${NBSP}– pack 6${NBSP}×${NBSP}1,5${NBSP}L`, 'boissons', 'Oasis', 'oasis-boissons', 21, 'pack', 50, 'in_stock', 4.5, 210, 2400, '2026-06-24', PHOTOS.waterBottle, "Bouteille d'eau minérale"],
  ['jus-orange-carton-12', `Jus d'orange 100${NBSP}%${NBSP}– carton 12${NBSP}×${NBSP}1${NBSP}L`, 'boissons', 'Oasis', 'oasis-boissons', 168, 'carton', 5, 'in_stock', 4.4, 67, 520, '2026-10-12', PHOTOS.orangeJuice, "Verre de jus d'orange"],
  ['boisson-gazeuse-canette-24', `Boisson gazeuse cola${NBSP}– 24 canettes 33${NBSP}cl`, 'boissons', 'Oasis', 'oasis-boissons', 96, 'carton', 10, 'in_stock', 4.1, 88, 1340, '2026-04-27', PHOTOS.sodaGlass, 'Verre de soda avec glaçons'],
  ['the-glace-citron-carton-12', `Thé glacé citron${NBSP}– carton 12${NBSP}×${NBSP}50${NBSP}cl`, 'boissons', 'Atay Sahara', 'oasis-boissons', 84, 'carton', 8, 'low', 4.3, 31, 260, '2026-11-29', PHOTOS.icedTea, 'Thé glacé au citron vert'],
  ['jus-fruits-mixes-carton-24', `Jus de fruits mixés${NBSP}– carton 24${NBSP}×${NBSP}25${NBSP}cl`, 'boissons', 'Saqia', 'oasis-boissons', 132, 'carton', 6, 'in_stock', 4.2, 22, 190, '2026-12-08', PHOTOS.smoothies, 'Trois jus de fruits colorés'],
  ['eau-source-5l-lot-4', `Eau de source${NBSP}– lot 4${NBSP}×${NBSP}5${NBSP}L`, 'boissons', 'Oasis', 'derb-omar-distribution', 34, 'lot', 30, 'out', 4.0, 45, 680, '2026-03-14', PHOTOS.waterGlass, "Eau versée dans un verre"],

  // Produits laitiers & Œufs
  ['lait-uht-entier-pack-6', `Lait UHT entier${NBSP}– pack 6${NBSP}×${NBSP}1${NBSP}L`, 'produits-laitiers', 'Lben Dar', 'laiterie-atlas', 45, 'pack', 20, 'in_stock', 4.5, 97, 1600, '2026-08-30', PHOTOS.milk, 'Lait versé dans un verre'],
  ['lben-carton-12', `Lben fermenté${NBSP}– carton 12${NBSP}×${NBSP}1${NBSP}L`, 'produits-laitiers', 'Lben Dar', 'laiterie-atlas', 96, 'carton', 6, 'low', 4.6, 41, 450, '2026-11-20', PHOTOS.milkGlass, 'Verre de lait fermenté'],
  ['yaourt-nature-plateau-24', `Yaourt nature${NBSP}– plateau 24 pots`, 'produits-laitiers', 'Lben Dar', 'laiterie-atlas', 58, 'plateau', 10, 'in_stock', 4.3, 36, 700, '2026-10-17', PHOTOS.yogurt, 'Pots de yaourt aux fraises'],
  ['beurre-doux-carton-20', `Beurre doux${NBSP}– carton 20${NBSP}×${NBSP}250${NBSP}g`, 'produits-laitiers', 'Lben Dar', 'laiterie-atlas', 410, 'carton', 2, 'in_stock', 4.7, 28, 150, '2026-07-02', PHOTOS.butter, 'Plaquette de beurre entamée'],
  ['fromage-pate-pressee-3kg', `Fromage à pâte pressée${NBSP}– meule 3${NBSP}kg`, 'produits-laitiers', 'Lben Dar', 'laiterie-atlas', 265, 'meule', 2, 'out', 4.4, 12, 60, '2026-12-06', PHOTOS.cheeseWheels, 'Meules de fromage'],
  ['oeufs-frais-plateau-30', `Œufs frais calibre M${NBSP}– plateau 30`, 'produits-laitiers', 'Ferme Tadla', 'derb-omar-distribution', 42, 'plateau', 20, 'in_stock', 4.5, 74, 1900, '2026-09-09', PHOTOS.eggs, "Plateau d'œufs frais"],

  // Entretien & Hygiène
  ['nettoyant-multi-surfaces-5l', `Nettoyant multi-surfaces${NBSP}– bidon 5${NBSP}L`, 'entretien-hygiene', 'Nadafa', 'nadafa-distribution', 75, 'bidon', 12, 'low', 4.1, 39, 410, '2026-06-16', PHOTOS.cleaningSpray, 'Pulvérisateur de nettoyant jaune', { featured: true }],
  ['lessive-liquide-carton-4', `Lessive liquide${NBSP}– carton 4${NBSP}×${NBSP}3${NBSP}L`, 'entretien-hygiene', 'Nadafa', 'nadafa-distribution', 188, 'carton', 5, 'in_stock', 4.3, 52, 360, '2026-10-24', PHOTOS.laundry, 'Linge dans un tambour de machine à laver'],
  ['savon-marseille-lot-48', `Savon de Marseille${NBSP}– lot de 48`, 'entretien-hygiene', 'Nadafa', 'derb-omar-distribution', 216, 'lot', 3, 'in_stock', 4.6, 63, 280, '2026-05-21', PHOTOS.soapBars, 'Pains de savon artisanaux'],
  ['papier-toilette-colis-48', `Papier toilette 2 plis${NBSP}– colis 48 rouleaux`, 'entretien-hygiene', 'Nadafa', 'nadafa-distribution', 119, 'colis', 10, 'in_stock', 4.2, 80, 1150, '2026-08-12', PHOTOS.toiletPaper, 'Rouleaux de papier toilette'],
  ['gants-nitrile-boite-100', `Gants nitrile bleus${NBSP}– boîte de 100`, 'entretien-hygiene', 'Nadafa', 'derb-omar-distribution', 54, 'boîte', 20, 'low', 4.4, 47, 830, '2026-11-06', PHOTOS.gloves, 'Mains en gants nitrile bleus'],
  ['nettoyant-vitres-citron-carton-12', `Nettoyant vitres citron${NBSP}– carton 12${NBSP}×${NBSP}750${NBSP}ml`, 'entretien-hygiene', 'Nadafa', 'nadafa-distribution', 132, 'carton', 4, 'out', 3.9, 11, 70, '2026-12-10', PHOTOS.lemonCleaner, 'Vaporisateur de nettoyant et citrons'],

  // Cosmétiques & Soins
  ['huile-argan-cosmetique-carton-24', `Huile d'argan cosmétique${NBSP}– carton 24${NBSP}×${NBSP}100${NBSP}ml`, 'cosmetiques-soins', 'Argania', 'argania-cosmetiques', 1150, 'carton', 1, 'in_stock', 4.8, 58, 85, '2026-09-19', PHOTOS.cosmetics, 'Flacons de soins et pierres'],
  ['savon-noir-beldi-seau-5kg', `Savon noir beldi${NBSP}– seau 5${NBSP}kg`, 'cosmetiques-soins', 'Argania', 'argania-cosmetiques', 175, 'seau', 4, 'in_stock', 4.7, 39, 170, '2026-07-27', PHOTOS.artisanSoap, 'Savons artisanaux et lavande'],
  ['shampooing-carton-12', `Shampooing doux${NBSP}– carton 12${NBSP}×${NBSP}1${NBSP}L`, 'cosmetiques-soins', 'Argania', 'argania-cosmetiques', 264, 'carton', 3, 'low', 4.3, 18, 110, '2026-11-14', PHOTOS.bottles, 'Flacons blancs de shampooing'],
  ['creme-hydratante-carton-24', `Crème hydratante${NBSP}– carton 24${NBSP}×${NBSP}250${NBSP}ml`, 'cosmetiques-soins', 'Argania', 'argania-cosmetiques', 456, 'carton', 2, 'in_stock', 4.5, 24, 75, '2026-12-02', PHOTOS.cream, 'Tube de crème sur un drap blanc'],

  // Fournitures scolaires
  ['cahiers-96-pages-lot-50', `Cahiers 96${NBSP}pages${NBSP}– lot de 50`, 'fournitures-scolaires', 'Al Qalam', 'papeterie-al-qalam', 180, 'lot', 5, 'in_stock', 4.6, 144, 1020, '2026-08-25', PHOTOS.notebook, 'Cahier à spirale ouvert et stylo', { featured: true }],
  ['crayons-couleur-boite-12-lot-24', `Crayons de couleur${NBSP}– 24 boîtes de 12`, 'fournitures-scolaires', 'Al Qalam', 'papeterie-al-qalam', 210, 'lot', 4, 'in_stock', 4.5, 57, 480, '2026-08-18', PHOTOS.coloredPencils, 'Crayons de couleur alignés'],
  ['stylos-bille-bleus-boite-50', `Stylos bille bleus${NBSP}– boîte de 50`, 'fournitures-scolaires', 'Al Qalam', 'papeterie-al-qalam', 62, 'boîte', 10, 'in_stock', 4.4, 96, 1500, '2026-07-30', PHOTOS.pen, 'Stylo bille sur fond bleu'],
  ['feutres-trousse-lot-20', `Feutres de coloriage${NBSP}– lot de 20 trousses`, 'fournitures-scolaires', 'Al Qalam', 'papeterie-al-qalam', 290, 'lot', 2, 'low', 4.3, 21, 130, '2026-09-06', PHOTOS.schoolMarkers, 'Trousse remplie de feutres'],
  ['cartables-scolaires-lot-10', `Cartables scolaires${NBSP}– lot de 10`, 'fournitures-scolaires', 'Al Qalam', 'papeterie-al-qalam', 850, 'lot', 1, 'in_stock', 4.2, 15, 60, '2026-08-04', PHOTOS.backpack, 'Sac à dos noir'],
  ['stylos-gel-noirs-boite-50', `Stylos gel noirs${NBSP}– boîte de 50`, 'fournitures-scolaires', 'Al Qalam', 'derb-omar-distribution', 88, 'boîte', 10, 'out', 4.1, 26, 220, '2026-10-08', PHOTOS.gelPen, 'Stylo gel noir'],
  ['kit-rentree-25-eleves', `Kit de rentrée${NBSP}– 25 élèves`, 'fournitures-scolaires', 'Al Qalam', 'papeterie-al-qalam', 1490, 'kit', 1, 'in_stock', 4.7, 12, 40, '2026-12-09', PHOTOS.schoolDesk, 'Livres, crayons et pomme sur un bureau'],

  // Emballages & Jetables
  ['boites-kraft-lot-100', `Boîtes kraft pliables${NBSP}– lot de 100`, 'emballages-jetables', 'Karton Pro', 'karton-pro', 240, 'lot', 3, 'in_stock', 4.1, 17, 140, '2026-10-27', PHOTOS.kraftBox, 'Boîte en carton kraft'],
  ['sacs-kraft-anses-lot-250', `Sacs kraft avec anses${NBSP}– lot de 250`, 'emballages-jetables', 'Karton Pro', 'karton-pro', 315, 'lot', 2, 'in_stock', 4.2, 23, 190, '2026-11-22', PHOTOS.kraftBag, 'Sac en papier kraft avec anses'],
  ['sacs-poubelle-100l-carton-200', `Sacs poubelle 100${NBSP}L${NBSP}– carton de 200`, 'emballages-jetables', 'Nadafa', 'nadafa-distribution', 145, 'carton', 5, 'low', 4.0, 34, 520, '2026-06-08', PHOTOS.binBags, 'Poubelle noire en extérieur'],
];

export const products = rows.map(
  ([id, name, category, brand, supplierId, price, unit, minQuantity, stock, rating, reviewCount, sales, createdAt, photo, alt, extras = {}]) => ({
    id,
    name,
    category,
    brand,
    supplierId,
    price,
    unit,
    minQuantity,
    stock,
    rating,
    reviewCount,
    sales,
    createdAt,
    photo,
    alt,
    featured: false,
    ...extras,
  })
);

export const getProduct = (id) => products.find((product) => product.id === id);
