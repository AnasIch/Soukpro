// Mock content for the landing page sections. Icons are referenced by name
// and resolved in the components, so this file stays plain data.

export const heroHighlights = ['Fournisseurs vérifiés', 'Prix de gros transparents', 'Livraison partout au Maroc'];

// The seven sectors of the home page. One is a link only when the catalogue
// (database) has this category (`slug`) with offers.
// The others show "Bientôt" until such a category is created and filled.
export const landingCategories = [
  { name: 'Vêtements & Mode', icon: 'shirt', slug: 'vetements-mode' },
  { name: 'Électronique & Informatique', icon: 'laptop', slug: 'electronique-informatique' },
  { name: 'Téléphonie & Accessoires', icon: 'phone', slug: 'telephonie-accessoires' },
  { name: 'Maison & Déco', icon: 'home', slug: 'maison-deco' },
  { name: 'Beauté & Soins', icon: 'beauty', slug: 'beaute-soins' },
  { name: 'Accessoires & Divers', icon: 'bag', slug: 'accessoires-divers' },
  { name: 'Fournitures Professionnelles', icon: 'supplies', slug: 'fournitures-professionnelles' },
];

export const steps = [
  { number: '01', icon: 'search', title: 'Découvrez', description: 'Parcourez des milliers de produits de gros et trouvez les fournisseurs adaptés à votre commerce.' },
  { number: '02', icon: 'compare', title: 'Comparez', description: 'Comparez prix, quantités minimales et délais de livraison entre plusieurs fournisseurs vérifiés.' },
  { number: '03', icon: 'order', title: 'Commandez', description: 'Commandez en quelques clics, payez à la livraison ou par virement, et suivez chaque étape jusqu’à votre magasin.' },
];

export const stats = [
  { value: 1200, suffix: '+', label: 'Fournisseurs vérifiés', description: 'Grossistes et fabricants contrôlés' },
  { value: 25000, suffix: '+', label: 'Produits de gros', description: 'Dans plus de 40 catégories' },
  { value: 45, label: 'Villes couvertes', description: 'De Tanger à Laâyoune' },
  { value: 48, suffix: '\u00a0h', label: 'Délai moyen de livraison', description: 'Dans les grandes villes' },
];

export const merchantBenefits = [
  { icon: 'clock', title: 'Gagnez du temps', description: 'Fini les déplacements chez chaque grossiste : tout votre approvisionnement au même endroit.' },
  { icon: 'compare', title: 'Comparez les prix de gros', description: 'Des prix clairs et à jour pour choisir la meilleure offre selon vos quantités.' },
  { icon: 'layers', title: 'Centralisez vos achats', description: 'Commandes, suivi de livraison, messages et historique regroupés dans votre espace commerçant.' },
];

export const supplierBenefits = [
  { icon: 'eye', title: 'Gagnez en visibilité', description: 'Présentez votre catalogue à des milliers de commerçants actifs chaque jour.' },
  { icon: 'users', title: 'Trouvez de nouveaux clients', description: 'Recevez des commandes de commerçants de tout le Maroc, au-delà de votre zone habituelle.' },
  { icon: 'clipboard', title: 'Gérez vos commandes de gros', description: 'Suivez commandes, stocks et livraisons depuis un espace fournisseur simple.' },
];
