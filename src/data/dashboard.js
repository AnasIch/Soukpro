import { LayoutDashboard, Package, Receipt, Settings, Store, Tags, Users, Wallet } from 'lucide-react';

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
  { id: 'CMD-DEMO-0006', client: 'Restaurant Exemple E', supplier: 'Fournisseur Démo 2', total: 15900, status: 'ACCEPTED', date: '2026-12-11' },
];

// Admin components preview (/design-system): invented figures only.
export const adminPreview = {
  stats: [
    { label: 'Fournisseurs approuvés', value: 4, trend: 33.3, icon: Store, tone: 'primary' },
    { label: 'Commerçants', value: 20, trend: 11.1, icon: Users, tone: 'info' },
    { label: 'Produits publiés', value: 34, trend: 6.3, icon: Package, tone: 'accent' },
    { label: 'Chiffre d’affaires livré', value: 184250, format: 'money', trend: -4.2, icon: Wallet, tone: 'success' },
  ],
  ordersPerMonth: [
    { month: 'Juil.', orders: 9 },
    { month: 'Août', orders: 12 },
    { month: 'Sept.', orders: 11 },
    { month: 'Oct.', orders: 15 },
    { month: 'Nov.', orders: 14 },
    { month: 'Déc.', orders: 19 },
  ],
  registrationsPerMonth: [
    { month: 'Juil.', merchants: 2, suppliers: 1 },
    { month: 'Août', merchants: 3, suppliers: 0 },
    { month: 'Sept.', merchants: 2, suppliers: 2 },
    { month: 'Oct.', merchants: 5, suppliers: 1 },
    { month: 'Nov.', merchants: 3, suppliers: 2 },
    { month: 'Déc.', merchants: 5, suppliers: 2 },
  ],
  ordersByStatus: [
    { status: 'pending', label: 'En attente', count: 8 },
    { status: 'open', label: 'En cours', count: 17 },
    { status: 'delivered', label: 'Livrées', count: 42 },
    { status: 'refused', label: 'Refusées', count: 5 },
    { status: 'cancelled', label: 'Annulées', count: 8 },
  ],
  suppliers: [
    { id: 'f-demo-1', name: 'Fournisseur Démo Atlas', city: 'Casablanca', status: 'PENDING', products: 0, total: 0, createdAt: '2026-12-18' },
    { id: 'f-demo-2', name: 'Fournisseur Démo Rif', city: 'Tanger', status: 'APPROVED', products: 12, total: 48250.5, createdAt: '2026-07-02' },
    { id: 'f-demo-3', name: 'Fournisseur Démo Souss', city: 'Agadir', status: 'APPROVED', products: 8, total: 23110, createdAt: '2026-08-14' },
    { id: 'f-demo-4', name: 'Fournisseur Démo Saïss', city: 'Fès', status: 'SUSPENDED', products: 5, total: 9870, createdAt: '2026-06-21' },
    { id: 'f-demo-5', name: 'Fournisseur Démo Gharb', city: 'Kénitra', status: 'REJECTED', products: 0, total: 0, createdAt: '2026-11-30' },
    { id: 'f-demo-6', name: 'Fournisseur Démo Oriental', city: 'Oujda', status: 'PENDING', products: 0, total: 0, createdAt: '2026-12-19' },
    { id: 'f-demo-7', name: 'Fournisseur Démo Tensift', city: 'Marrakech', status: 'APPROVED', products: 9, total: 31540, createdAt: '2026-09-09' },
  ],
};
