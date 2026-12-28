// Content for the authentication screens: roles, registration fields and
// the promotional panel copy for each state. Icons are referenced by name
// and resolved in components/auth, so this file stays plain data.
import { categories } from './categories';
import { PHOTOS } from './images';

export const AUTH_ROUTES = {
  login: '/connexion',
  register: '/inscription',
  forgot: '/mot-de-passe-oublie',
};

export const ROLES = {
  merchant: 'commercant',
  supplier: 'fournisseur',
};

export const roleOptions = [
  {
    id: ROLES.merchant,
    icon: 'store',
    title: 'Je suis commerçant',
    description: 'Boutique, téléphonie, déco, parfumerie : achetez en gros au meilleur prix.',
    perks: ['Prix de gros transparents', 'Paiement à la livraison'],
  },
  {
    id: ROLES.supplier,
    icon: 'truck',
    title: 'Je suis fournisseur',
    description: 'Grossiste, fabricant ou distributeur : vendez à des commerçants de tout le Maroc.',
    perks: ['Catalogue en ligne gratuit', 'Commandes centralisées'],
  },
];

/** Cities offered in the forms, with their region (shown on a supplier's public page). */
export const CITY_REGIONS = {
  Agadir: 'Souss-Massa',
  'Béni Mellal': 'Béni Mellal-Khénifra',
  Casablanca: 'Casablanca-Settat',
  'El Jadida': 'Casablanca-Settat',
  Fès: 'Fès-Meknès',
  Ifrane: 'Fès-Meknès',
  Kénitra: 'Rabat-Salé-Kénitra',
  Laâyoune: 'Laâyoune-Sakia El Hamra',
  Marrakech: 'Marrakech-Safi',
  Meknès: 'Fès-Meknès',
  Mohammedia: 'Casablanca-Settat',
  Nador: 'Oriental',
  Oujda: 'Oriental',
  Rabat: 'Rabat-Salé-Kénitra',
  Safi: 'Marrakech-Safi',
  Salé: 'Rabat-Salé-Kénitra',
  Settat: 'Casablanca-Settat',
  Tanger: 'Tanger-Tétouan-Al Hoceïma',
  Tétouan: 'Tanger-Tétouan-Al Hoceïma',
};

export const cities = Object.keys(CITY_REGIONS)
  .sort((a, b) => a.localeCompare(b, 'fr'))
  .map((city) => ({ value: city, label: city }));

const merchantCategories = [
  'Boutique de vêtements', 'Téléphonie / Informatique', 'Décoration / Maison', 'Parfumerie / Cosmétique',
  'Épicerie', 'Supérette / Mini-market', 'Café / Restaurant', 'Boulangerie / Pâtisserie',
  'Papeterie / Librairie', 'Droguerie / Quincaillerie', 'Parapharmacie', 'Autre commerce',
].map((label) => ({ value: label, label }));

const supplierCategories = categories.map((category) => ({ value: category.slug, label: category.name }));

/**
 * Registration fields per role. `span: 2` takes the full row on wide forms.
 * `type`: text | email | tel | password | select | textarea.
 */
export const registrationFields = {
  [ROLES.merchant]: [
    { name: 'fullName', label: 'Nom complet', icon: 'user', autoComplete: 'name', placeholder: 'Yassine Alaoui' },
    { name: 'businessName', label: 'Nom du commerce', icon: 'store', autoComplete: 'organization', placeholder: 'Épicerie Al Baraka' },
    { name: 'email', label: 'Email professionnel', type: 'email', icon: 'mail', autoComplete: 'email', placeholder: 'nom@commerce.ma' },
    { name: 'phone', label: 'Téléphone', type: 'tel', icon: 'phone', autoComplete: 'tel', placeholder: '06 12 34 56 78' },
    { name: 'city', label: 'Ville', type: 'select', options: cities, placeholder: 'Choisir une ville' },
    { name: 'businessCategory', label: 'Type de commerce', type: 'select', options: merchantCategories, placeholder: 'Choisir un type' },
    { name: 'password', label: 'Mot de passe', type: 'password', autoComplete: 'new-password', strength: true },
    { name: 'confirmPassword', label: 'Confirmer le mot de passe', type: 'password', autoComplete: 'new-password' },
  ],
  [ROLES.supplier]: [
    { name: 'companyName', label: "Nom de l'entreprise", icon: 'building', autoComplete: 'organization', placeholder: 'Comptoir Atay SARL' },
    { name: 'contactName', label: 'Personne à contacter', icon: 'user', autoComplete: 'name', placeholder: 'Salma Bennani' },
    { name: 'email', label: 'Email professionnel', type: 'email', icon: 'mail', autoComplete: 'email', placeholder: 'contact@entreprise.ma' },
    { name: 'phone', label: 'Téléphone', type: 'tel', icon: 'phone', autoComplete: 'tel', placeholder: '05 22 12 34 56' },
    { name: 'address', label: 'Adresse professionnelle', icon: 'mapPin', autoComplete: 'street-address', placeholder: 'Zone industrielle, lot 12', span: 2 },
    { name: 'city', label: 'Ville', type: 'select', options: cities, placeholder: 'Choisir une ville' },
    { name: 'businessCategory', label: "Secteur d'activité", type: 'select', options: supplierCategories, placeholder: 'Choisir un secteur' },
    { name: 'description', label: "Description de l'activité", type: 'textarea', maxLength: 300, span: 2, placeholder: 'Produits proposés, zones de livraison, conditionnements…' },
    { name: 'password', label: 'Mot de passe', type: 'password', autoComplete: 'new-password', strength: true },
    { name: 'confirmPassword', label: 'Confirmer le mot de passe', type: 'password', autoComplete: 'new-password' },
  ],
};

// Promotional panel content per screen. Keys: login | forgot | roles |
// commercant | fournisseur.
export const promoContent = {
  login: {
    photo: PHOTOS.warehouseAisle,
    alt: "Allée d'un entrepôt de distribution remplie de marchandises",
    eyebrow: 'Marketplace B2B · Maroc',
    title: 'Simplifiez vos achats professionnels.',
    description:
      'Comparez les offres de 1 200 grossistes vérifiés, commandez en quelques clics et suivez vos livraisons partout au Maroc.',
    highlights: [
      { icon: 'shield', label: 'Fournisseurs vérifiés' },
      { icon: 'truck', label: 'Livraison en 48 h' },
    ],
  },
  forgot: {
    photo: PHOTOS.warehouseShelves,
    alt: 'Rayonnages jaunes dans un entrepôt logistique',
    eyebrow: 'Sécurité du compte',
    title: 'Votre compte, en toute sécurité.',
    description: 'Recevez un lien sécurisé par email pour choisir un nouveau mot de passe en moins de deux minutes.',
    highlights: [
      { icon: 'lock', label: 'Lien valable 30 minutes' },
      { icon: 'shield', label: 'Données chiffrées' },
    ],
  },
  roles: {
    photo: PHOTOS.vases,
    alt: "Vases artisanaux en céramique",
    eyebrow: 'Inscription gratuite',
    title: 'Rejoignez le souk des professionnels.',
    description: 'Commerçants et fournisseurs se retrouvent sur SoukPro pour acheter et vendre en gros, sans intermédiaire.',
    highlights: [
      { icon: 'sparkles', label: 'Sans engagement' },
      { icon: 'shield', label: 'Comptes vérifiés' },
    ],
  },
  [ROLES.merchant]: {
    photo: PHOTOS.clothingStore,
    alt: "Boutique de vêtements bien approvisionnée",
    eyebrow: 'Compte commerçant',
    title: 'Approvisionnez votre commerce en quelques clics.',
    description: 'Tout votre réassort au même endroit : prix de gros, quantités minimales claires et paiement à la livraison.',
    highlights: [
      { icon: 'package', label: '25 000+ produits' },
      { icon: 'truck', label: '45 villes livrées' },
    ],
  },
  [ROLES.supplier]: {
    photo: PHOTOS.warehouseStock,
    alt: 'Entrepôt rempli de cartons prêts à être expédiés',
    eyebrow: 'Compte fournisseur',
    title: 'Vendez à des milliers de commerçants.',
    description: 'Publiez votre catalogue, recevez des commandes de tout le Maroc et gérez vos livraisons depuis un seul espace.',
    highlights: [
      { icon: 'badge', label: 'Badge « Vérifié » sous 48 h' },
      { icon: 'users', label: '18 000 commerçants actifs' },
    ],
  },
};
