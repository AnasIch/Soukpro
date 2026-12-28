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
  // Vêtements & Mode
  ['veste-simili-cuir-femme', `Veste simili cuir femme${NBSP}– tailles S à XL`, 'vetements-mode', 'ModePro', 'modepro-maroc', 289, 'pièce', 10, 'in_stock', 4.8, 126, 940, '2026-09-14', PHOTOS.leatherJacket, "Veste noire en simili cuir", { featured: true }],
  ['veste-bomber-terracotta', `Veste bomber légère${NBSP}– coloris terracotta`, 'vetements-mode', 'ModePro', 'modepro-maroc', 195, 'pièce', 12, 'low', 4.6, 51, 310, '2026-11-02', PHOTOS.bomber, "Veste bomber terracotta sur cintre"],
  ['chemises-homme-lot-6', `Chemises homme${NBSP}– lot de 6`, 'vetements-mode', 'ModePro', 'modepro-maroc', 540, 'lot', 4, 'in_stock', 4.7, 64, 290, '2026-10-21', PHOTOS.foldedShirts, "Trois chemises pliées sur un plateau en bois"],
  ['sweat-capuche-gris-lot-10', `Sweat à capuche gris${NBSP}– lot de 10`, 'vetements-mode', 'ModePro', 'modepro-maroc', 980, 'lot', 2, 'in_stock', 4.5, 39, 170, '2026-11-18', PHOTOS.hoodie, "Sweat à capuche gris porté de dos"],
  ['tshirts-unis-lot-20', `T-shirts unis coton${NBSP}– lot de 20`, 'vetements-mode', 'Souss Textile', 'souss-textile', 620, 'lot', 3, 'in_stock', 4.2, 58, 610, '2026-08-03', PHOTOS.foldedTees, "T-shirts unis pliés de plusieurs couleurs"],
  ['sweat-blanc-lot-10', `Sweat col rond blanc${NBSP}– lot de 10`, 'vetements-mode', 'Souss Textile', 'souss-textile', 750, 'lot', 2, 'low', 4.0, 14, 240, '2026-12-04', PHOTOS.sweatshirt, "Sweat blanc à col rond posé à plat"],
  ['poncho-maille-ecru', `Poncho en maille écru${NBSP}– taille unique`, 'vetements-mode', 'Souss Textile', 'souss-textile', 110, 'pièce', 10, 'in_stock', 4.3, 22, 190, '2026-10-05', PHOTOS.knitPoncho, "Poncho en maille écru sur cintre"],
  ['chemise-jean-pois', `Chemise en jean à pois${NBSP}– tailles S à${NBSP}L`, 'vetements-mode', 'Derb Omar', 'derb-omar-distribution', 128, 'pièce', 12, 'in_stock', 4.3, 29, 205, '2026-08-22', PHOTOS.denimShirt, "Chemise en jean à petits pois"],
  ['tshirts-blancs-lot-50', `T-shirts blancs${NBSP}– lot de 50`, 'vetements-mode', 'Derb Omar', 'derb-omar-distribution', 1250, 'lot', 1, 'in_stock', 4.5, 87, 760, '2026-07-11', PHOTOS.whiteTee, "T-shirt blanc porté"],

  // Électronique & Informatique
  ['souris-sans-fil', `Souris sans fil${NBSP}– 2,4${NBSP}GHz`, 'electronique-informatique', 'TechWorld', 'techworld', 92, 'pièce', 20, 'low', 4.7, 203, 1480, '2026-06-02', PHOTOS.mouse, "Souris sans fil grise", { featured: true }],
  ['casque-bluetooth-noir', `Casque Bluetooth pliable${NBSP}– noir`, 'electronique-informatique', 'TechWorld', 'techworld', 245, 'pièce', 10, 'in_stock', 4.6, 118, 820, '2026-09-28', PHOTOS.headphones, "Casque audio noir sur fond jaune", { featured: true }],
  ['ordinateur-portable-14', `Ordinateur portable 14 pouces${NBSP}– 8${NBSP}Go / 256${NBSP}Go`, 'electronique-informatique', 'TechWorld', 'techworld', 3890, 'pièce', 3, 'in_stock', 4.5, 64, 85, '2026-11-25', PHOTOS.laptop, "Ordinateur portable ouvert sur un bureau"],
  ['clavier-sans-fil-blanc', `Clavier sans fil compact${NBSP}– blanc`, 'electronique-informatique', 'TechWorld', 'techworld', 138, 'pièce', 10, 'in_stock', 4.4, 92, 540, '2026-05-15', PHOTOS.keyboard, "Clavier blanc sur un bureau en bois"],
  ['clavier-mecanique-retro', `Clavier mécanique rétro${NBSP}– format compact`, 'electronique-informatique', 'TechWorld', 'techworld', 420, 'pièce', 5, 'in_stock', 4.8, 33, 95, '2026-12-01', PHOTOS.mechanicalKeyboard, "Clavier mécanique beige"],

  // Téléphonie & Accessoires
  ['smartphone-6-5-pouces', `Smartphone 6,5 pouces${NBSP}– 128${NBSP}Go double SIM`, 'telephonie-accessoires', 'Oasis Mobile', 'oasis-mobile', 1490, 'pièce', 5, 'in_stock', 4.4, 67, 520, '2026-10-12', PHOTOS.smartphone, "Smartphone à écran clair sur une table"],
  ['coque-carbone-lot-20', `Coque effet carbone${NBSP}– lot de 20`, 'telephonie-accessoires', 'Oasis Mobile', 'oasis-mobile', 360, 'lot', 5, 'in_stock', 4.1, 88, 1340, '2026-04-27', PHOTOS.carbonCase, "Téléphone dans une coque effet carbone"],
  ['coque-simili-cuir-lot-20', `Coque simili cuir${NBSP}– lot de 20`, 'telephonie-accessoires', 'Oasis Mobile', 'oasis-mobile', 440, 'lot', 4, 'low', 4.3, 31, 260, '2026-11-29', PHOTOS.leatherCase, "Coque noire en simili cuir texturé"],
  ['ecouteurs-sans-fil-lot-10', `Écouteurs sans fil avec boîtier${NBSP}– lot de 10`, 'telephonie-accessoires', 'Oasis Mobile', 'oasis-mobile', 890, 'lot', 2, 'in_stock', 4.5, 210, 2400, '2026-06-24', PHOTOS.earbuds, "Trois paires d’écouteurs sans fil dans leur boîtier", { featured: true }],
  ['montre-connectee-blanche', `Montre connectée${NBSP}– bracelet blanc`, 'telephonie-accessoires', 'PhoneZone', 'phonezone-distribution', 265, 'pièce', 10, 'in_stock', 4.2, 48, 380, '2026-10-24', PHOTOS.smartwatch, "Montre connectée à bracelet blanc"],
  ['chargeur-secteur-lot-20', `Chargeur secteur avec câble${NBSP}– lot de 20`, 'telephonie-accessoires', 'PhoneZone', 'phonezone-distribution', 780, 'lot', 2, 'out', 3.9, 11, 70, '2026-12-10', PHOTOS.charger, "Chargeur secteur blanc et son câble"],
  ['chargeurs-universels-carton-50', `Chargeurs universels${NBSP}– carton de 50`, 'telephonie-accessoires', 'Derb Omar', 'derb-omar-distribution', 1650, 'carton', 1, 'in_stock', 4.4, 47, 830, '2026-11-06', PHOTOS.charger, "Chargeur blanc avec câble enroulé"],

  // Maison & Déco
  ['tapis-traditionnel-160x230', `Tapis traditionnel${NBSP}– 160${NBSP}× 230${NBSP}cm`, 'maison-deco', 'DécoMaison', 'decomaison', 690, 'pièce', 3, 'in_stock', 4.9, 156, 390, '2026-08-25', PHOTOS.rug, "Tapis à motifs traditionnels roulé", { featured: true }],
  ['bougie-parfumee-carton-12', `Bougie parfumée en verre${NBSP}– carton de 12`, 'maison-deco', 'DécoMaison', 'decomaison', 420, 'carton', 3, 'in_stock', 4.7, 61, 540, '2026-10-17', PHOTOS.candle, "Bougie allumée dans un verre"],
  ['vases-ceramique-lot-6', `Vases en céramique${NBSP}– lot de 6`, 'maison-deco', 'DécoMaison', 'decomaison', 510, 'lot', 2, 'in_stock', 4.8, 71, 210, '2026-10-30', PHOTOS.vases, "Trois vases en céramique grise"],
  ['cadres-photo-assortis-lot-12', `Cadres photo assortis${NBSP}– lot de 12`, 'maison-deco', 'DécoMaison', 'decomaison', 360, 'lot', 4, 'low', 4.4, 36, 300, '2026-11-20', PHOTOS.frames, "Mur couvert de cadres assortis"],
  ['fauteuil-scandinave-jaune', `Fauteuil scandinave${NBSP}– tissu jaune`, 'maison-deco', 'Atelier du Gharb', 'atelier-du-gharb', 1290, 'pièce', 2, 'out', 4.6, 132, 125, '2026-05-08', PHOTOS.armchair, "Fauteuil jaune dans un salon clair", { featured: true }],
  ['lampe-metal-grise', `Lampe en métal orientable${NBSP}– gris`, 'maison-deco', 'Atelier du Gharb', 'atelier-du-gharb', 215, 'pièce', 6, 'in_stock', 4.4, 27, 300, '2026-09-02', PHOTOS.lamp, "Lampe grise orientable"],
  ['oreiller-confort-lot-10', `Oreiller confort 50${NBSP}× 70${NBSP}cm${NBSP}– lot de 10`, 'maison-deco', 'Atelier du Gharb', 'atelier-du-gharb', 580, 'lot', 2, 'in_stock', 4.3, 40, 450, '2026-07-19', PHOTOS.pillow, "Oreiller blanc sur fond jaune"],
  ['plante-pot-lot-12', `Plante grasse en pot${NBSP}– lot de 12`, 'maison-deco', 'Derb Omar', 'derb-omar-distribution', 336, 'lot', 2, 'out', 4.2, 23, 140, '2026-04-09', PHOTOS.pottedPlant, "Plante grasse dans un pot vert d’eau"],

  // Beauté & Soins
  ['huile-argan-cosmetique-carton-24', `Huile d'argan cosmétique${NBSP}– carton 24${NBSP}× 100${NBSP}ml`, 'beaute-soins', 'Argania', 'argania-cosmetiques', 1150, 'carton', 1, 'in_stock', 4.8, 58, 85, '2026-09-19', PHOTOS.amberOil, "Flacon d'huile ambrée", { featured: true }],
  ['coffret-soins-naturels-lot-6', `Coffret de soins naturels${NBSP}– lot de 6`, 'beaute-soins', 'Argania', 'argania-cosmetiques', 870, 'lot', 2, 'in_stock', 4.7, 44, 120, '2026-07-27', PHOTOS.cosmetics, "Flacons de soins et galets"],
  ['shampooing-carton-12', `Shampooing doux${NBSP}– carton 12${NBSP}× 1${NBSP}L`, 'beaute-soins', 'Argania', 'argania-cosmetiques', 264, 'carton', 3, 'low', 4.3, 18, 110, '2026-11-14', PHOTOS.bottles, "Flacons blancs de shampooing"],
  ['creme-hydratante-carton-24', `Crème hydratante${NBSP}– carton 24${NBSP}× 250${NBSP}ml`, 'beaute-soins', 'Argania', 'argania-cosmetiques', 456, 'carton', 2, 'in_stock', 4.5, 24, 75, '2026-12-02', PHOTOS.cream, "Tube de crème sur un drap blanc"],
  ['savons-artisanaux-lot-48', `Savons artisanaux à la lavande${NBSP}– lot de 48`, 'beaute-soins', 'Derb Omar', 'derb-omar-distribution', 432, 'lot', 2, 'in_stock', 4.6, 63, 280, '2026-05-21', PHOTOS.artisanSoap, "Savons artisanaux et lavande"],
  ['kit-maquillage-lot-12', `Kit maquillage complet${NBSP}– lot de 12`, 'beaute-soins', 'Derb Omar', 'derb-omar-distribution', 960, 'lot', 1, 'low', 4.1, 19, 160, '2026-02-17', PHOTOS.makeup, "Pinceaux, rouge à lèvres et poudres"],

  // Accessoires & Divers
  ['ceinture-cuir-marron', `Ceinture en cuir${NBSP}– marron`, 'accessoires-divers', 'Bab Ftouh', 'maroquinerie-bab-ftouh', 85, 'pièce', 10, 'in_stock', 4.6, 97, 700, '2026-08-30', PHOTOS.belt, "Ceinture en cuir marron"],
  ['portefeuille-cuir-homme', `Portefeuille en cuir homme${NBSP}– marron`, 'accessoires-divers', 'Bab Ftouh', 'maroquinerie-bab-ftouh', 120, 'pièce', 10, 'in_stock', 4.9, 74, 450, '2026-09-09', PHOTOS.wallet, "Portefeuille en cuir marron", { featured: true }],
  ['montre-bracelet-cuir', `Montre à bracelet cuir${NBSP}– cadran blanc`, 'accessoires-divers', 'Bab Ftouh', 'maroquinerie-bab-ftouh', 175, 'pièce', 8, 'low', 4.5, 41, 260, '2026-11-22', PHOTOS.watch, "Montre à cadran blanc tenue en main"],
  ['collier-perles-lot-10', `Collier de perles fantaisie${NBSP}– lot de 10`, 'accessoires-divers', 'Bab Ftouh', 'maroquinerie-bab-ftouh', 390, 'lot', 2, 'in_stock', 4.4, 28, 150, '2026-07-02', PHOTOS.necklace, "Collier de perles dans son écrin"],
  ['casquettes-grises-lot-24', `Casquettes en coton gris${NBSP}– lot de 24`, 'accessoires-divers', 'Derb Omar', 'derb-omar-distribution', 600, 'lot', 2, 'in_stock', 4.3, 45, 680, '2026-03-14', PHOTOS.greyCap, "Casquette grise en coton"],
  ['sac-dos-bleu-marine', `Sac à dos bleu marine${NBSP}– 20${NBSP}L`, 'accessoires-divers', 'Derb Omar', 'derb-omar-distribution', 145, 'pièce', 10, 'in_stock', 4.2, 34, 480, '2026-08-04', PHOTOS.backpack, "Sac à dos bleu marine"],

  // Fournitures Professionnelles
  ['chaise-bureau-pivotante', `Chaise de bureau pivotante${NBSP}– tissu beige`, 'fournitures-professionnelles', 'Al Qalam', 'papeterie-al-qalam', 740, 'pièce', 2, 'in_stock', 4.5, 57, 130, '2026-09-06', PHOTOS.officeChair, "Chaise de bureau beige"],
  ['cahiers-96-pages-lot-50', `Cahiers 96 pages${NBSP}– lot de 50`, 'fournitures-professionnelles', 'Al Qalam', 'papeterie-al-qalam', 180, 'lot', 5, 'in_stock', 4.6, 144, 1020, '2026-08-18', PHOTOS.notebook, "Cahier à spirale ouvert et stylo"],
  ['stylos-bille-bleus-boite-50', `Stylos bille bleus${NBSP}– boîte de 50`, 'fournitures-professionnelles', 'Al Qalam', 'papeterie-al-qalam', 62, 'boîte', 10, 'in_stock', 4.4, 96, 1500, '2026-07-30', PHOTOS.pen, "Stylo bille sur fond bleu"],
  ['crayons-couleur-boite-12-lot-24', `Crayons de couleur${NBSP}– 24 boîtes de 12`, 'fournitures-professionnelles', 'Al Qalam', 'papeterie-al-qalam', 210, 'lot', 4, 'in_stock', 4.5, 21, 220, '2026-06-16', PHOTOS.coloredPencils, "Crayons de couleur alignés"],
  ['boites-kraft-lot-100', `Boîtes kraft pliables${NBSP}– lot de 100`, 'fournitures-professionnelles', 'Karton Pro', 'karton-pro', 240, 'lot', 3, 'in_stock', 4.1, 17, 140, '2026-10-27', PHOTOS.kraftBox, "Boîte en carton kraft"],
  ['sacs-kraft-anses-lot-250', `Sacs kraft avec anses${NBSP}– lot de 250`, 'fournitures-professionnelles', 'Karton Pro', 'karton-pro', 315, 'lot', 2, 'in_stock', 4.2, 23, 190, '2026-11-22', PHOTOS.kraftBag, "Sac en papier kraft avec anses"],
  ['gants-nitrile-boite-100', `Gants nitrile bleus${NBSP}– boîte de 100`, 'fournitures-professionnelles', 'Derb Omar', 'derb-omar-distribution', 54, 'boîte', 20, 'low', 4.4, 80, 830, '2026-08-12', PHOTOS.gloves, "Mains en gants nitrile bleus"],
  ['nettoyant-multi-surfaces-5l', `Nettoyant multi-surfaces${NBSP}– bidon 5${NBSP}L`, 'fournitures-professionnelles', 'Al Qalam', 'papeterie-al-qalam', 75, 'bidon', 12, 'low', 4.1, 39, 410, '2026-10-08', PHOTOS.cleaningSpray, "Pulvérisateur de nettoyant jaune"],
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
