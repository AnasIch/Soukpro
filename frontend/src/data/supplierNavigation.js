import { BarChart3, Building2, LayoutDashboard, MessagesSquare, Package, Receipt, Settings } from 'lucide-react';
import { findNavigationPage, ROLE_AREAS } from './dashboardNavigation';

// Supplier space sidebar (same shell as the administration).
// `badge`: a live count shown next to the entry (see layouts/SupplierLayout.jsx);
// `badgeLabel`: what it counts, for screen readers (default "en attente").
const BASE = ROLE_AREAS.fournisseur.to;

export const SUPPLIER_ROUTES = {
  dashboard: BASE,
  orders: `${BASE}/commandes`,
  products: `${BASE}/produits`,
  messages: `${BASE}/messages`,
  statistics: `${BASE}/statistiques`,
  company: `${BASE}/entreprise`,
  settings: `${BASE}/parametres`,
};

export const supplierNavigation = [
  {
    title: 'Pilotage',
    items: [
      { label: 'Tableau de bord', to: SUPPLIER_ROUTES.dashboard, icon: LayoutDashboard, end: true },
      { label: 'Statistiques', to: SUPPLIER_ROUTES.statistics, icon: BarChart3 },
    ],
  },
  {
    title: 'Ventes',
    items: [
      { label: 'Commandes', to: SUPPLIER_ROUTES.orders, icon: Receipt, badge: 'ordersToHandle' },
      { label: 'Mes produits', to: SUPPLIER_ROUTES.products, icon: Package },
      { label: 'Messages', to: SUPPLIER_ROUTES.messages, icon: MessagesSquare, badge: 'unreadMessages', badgeLabel: 'non lus' },
    ],
  },
  {
    title: 'Compte',
    items: [
      { label: 'Mon entreprise', to: SUPPLIER_ROUTES.company, icon: Building2 },
      { label: 'Paramètres', to: SUPPLIER_ROUTES.settings, icon: Settings },
    ],
  },
];

export const findSupplierPage = (pathname) => findNavigationPage(supplierNavigation, pathname);

/** Where a supplier notification leads. */
const supplierNotificationLink = (notification) =>
  notification.conversationId
    ? `${SUPPLIER_ROUTES.messages}?conversation=${notification.conversationId}`
    : notification.orderId
    ? `${SUPPLIER_ROUTES.orders}?commande=${notification.orderId}`
    : notification.productId
      ? `${SUPPLIER_ROUTES.products}?produit=${notification.productId}`
      : SUPPLIER_ROUTES.dashboard;

/** The supplier space, for layouts/DashboardLayout. */
export const supplierArea = {
  label: 'Espace fournisseur',
  home: SUPPLIER_ROUTES.dashboard,
  navigation: supplierNavigation,
  sidebarLabel: 'Navigation de l’espace fournisseur',
  storageKey: 'soukpro.supplier.sidebar',
  findPage: findSupplierPage,
  roleLabel: 'Fournisseur',
  settingsTo: SUPPLIER_ROUTES.settings,
  notificationLink: supplierNotificationLink,
};
