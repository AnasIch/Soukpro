// Navigation and footer links. Routes that do not exist yet show the
// "coming soon" page (see src/routes/AppRoutes.jsx).

export const ROUTES = {
  home: '/',
  catalogue: '/catalogue',
  categories: '/categories',
  suppliers: '/fournisseurs',
  login: '/connexion',
  register: '/inscription',
  forgotPassword: '/mot-de-passe-oublie',
  registerMerchant: '/inscription?profil=commercant',
  registerSupplier: '/inscription?profil=fournisseur',
  cart: '/panier',
  checkout: '/panier/commande',
  orderPlaced: '/panier/commande-envoyee',
  notifications: '/notifications',
  help: '/aide',
  product: (id) => `/products/${id}`,
  category: (slug) => `/categories/${slug}`,
  supplier: (id) => `/fournisseurs/${id}`,
  search: (query) => `/catalogue?q=${encodeURIComponent(query)}`,
};

export const mainNav = [
  { label: 'Accueil', to: ROUTES.home, end: true },
  { label: 'Catalogue', to: ROUTES.catalogue },
  { label: 'Catégories', to: ROUTES.categories },
  { label: 'Fournisseurs', to: ROUTES.suppliers },
];

// Short reassurance messages: footer strip and mobile menu.
export const utilityMessages = ['Livraison dans 45 villes', 'Paiement à la livraison ou à 30 jours'];

export const footerColumns = [
  {
    title: 'Marketplace',
    links: [
      { label: 'Catalogue', to: ROUTES.catalogue },
      { label: 'Catégories', to: ROUTES.categories },
      { label: 'Fournisseurs', to: ROUTES.suppliers },
      { label: 'Promotions', to: '/promotions' },
    ],
  },
  {
    title: 'Compte',
    links: [
      { label: 'Se connecter', to: ROUTES.login },
      { label: 'Créer un compte commerçant', to: ROUTES.registerMerchant },
      { label: 'Devenir fournisseur', to: ROUTES.registerSupplier },
      { label: 'Mes commandes', to: '/espace-commercant/commandes' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: "Centre d'aide", to: ROUTES.help },
      { label: 'Nous contacter', to: '/contact' },
      { label: 'Livraison', to: '/livraison' },
      { label: 'Retours & litiges', to: '/retours' },
    ],
  },
];

export const legalLinks = [
  { label: 'Mentions légales', to: '/mentions-legales' },
  { label: 'Confidentialité', to: '/confidentialite' },
  { label: 'CGU', to: '/cgu' },
  { label: 'Cookies', to: '/cookies' },
];

// Social accounts. PLACEHOLDERS: SoukPro has no accounts yet, so the
// links point nowhere ('#'); replace `href` when they exist.
export const socialLinks = [
  { label: 'LinkedIn', icon: 'linkedin', href: '#' },
  { label: 'Instagram', icon: 'instagram', href: '#' },
  { label: 'Facebook', icon: 'facebook', href: '#' },
];
