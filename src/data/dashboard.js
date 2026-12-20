import { LayoutDashboard, Package, Receipt, Settings, Store, Tags, Users } from 'lucide-react';

// Dashboard navigation and DEMO data. The navigation is the future admin
// sidebar; the routes are not built yet (they show the "coming soon" page).
// Every figure, order and company name below is invented for the
// /design-system preview: not real prices, people or businesses.

export const adminNavigation = [
  {
    title: 'Pilotage',
    items: [
      { label: 'Tableau de bord', to: '/admin', icon: LayoutDashboard, end: true },
      { label: 'Commandes', to: '/admin/commandes', icon: Receipt, badge: 12 },
    ],
  },
  {
    title: 'Marketplace',
    items: [
      { label: 'Fournisseurs', to: '/admin/fournisseurs', icon: Store, badge: 3 },
      { label: 'Clients', to: '/admin/clients', icon: Users },
      { label: 'Produits', to: '/admin/produits', icon: Package },
      { label: 'Catégories', to: '/admin/categories', icon: Tags },
    ],
  },
  {
    title: 'Compte',
    items: [{ label: 'Paramètres', to: '/admin/parametres', icon: Settings }],
  },
];

export const demoStats = [
  { label: 'Commandes ce mois (démo)', value: 1284, delta: 12.4, tone: 'primary' },
  { label: 'Volume d’affaires (démo)', value: 482300, suffix: ' MAD', delta: 8.1, tone: 'success' },
  { label: 'Fournisseurs actifs (démo)', value: 96, delta: -2.3, tone: 'accent' },
  { label: 'Taux d’annulation (démo)', value: 1.8, decimals: 1, suffix: ' %', delta: -0.4, invertDelta: true, tone: 'info' },
];

export const demoOrders = [
  { id: 'CMD-DEMO-0001', client: 'Épicerie Exemple A', supplier: 'Fournisseur Démo 1', total: 4820, status: 'PENDING', date: '2026-12-18' },
  { id: 'CMD-DEMO-0002', client: 'Supérette Exemple B', supplier: 'Fournisseur Démo 2', total: 12650, status: 'PREPARING', date: '2026-12-17' },
  { id: 'CMD-DEMO-0003', client: 'Café Exemple C', supplier: 'Fournisseur Démo 1', total: 2310, status: 'SHIPPED', date: '2026-12-16' },
  { id: 'CMD-DEMO-0004', client: 'Papeterie Exemple D', supplier: 'Fournisseur Démo 3', total: 7480, status: 'DELIVERED', date: '2026-12-14' },
  { id: 'CMD-DEMO-0005', client: 'Épicerie Exemple A', supplier: 'Fournisseur Démo 3', total: 960, status: 'CANCELLED', date: '2026-12-12' },
  { id: 'CMD-DEMO-0006', client: 'Restaurant Exemple E', supplier: 'Fournisseur Démo 2', total: 15900, status: 'CONFIRMED', date: '2026-12-11' },
];
