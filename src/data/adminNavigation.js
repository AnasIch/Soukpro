import { BarChart3, LayoutDashboard, Package, Receipt, Settings, Store, Tags, Users } from 'lucide-react';
import { findNavigationPage } from './dashboardNavigation';

// Administration sidebar. `badge`: a live count shown next to the entry
// (see layouts/AdminLayout.jsx). `end`: active on the exact path only.
export const ADMIN_ROUTES = {
  dashboard: '/admin',
  users: '/admin/utilisateurs',
  suppliers: '/admin/fournisseurs',
  categories: '/admin/categories',
  products: '/admin/produits',
  orders: '/admin/commandes',
  statistics: '/admin/statistiques',
  settings: '/admin/parametres',
};

export const adminNavigation = [
  {
    title: 'Pilotage',
    items: [
      { label: 'Tableau de bord', to: ADMIN_ROUTES.dashboard, icon: LayoutDashboard, end: true },
      { label: 'Statistiques', to: ADMIN_ROUTES.statistics, icon: BarChart3 },
    ],
  },
  {
    title: 'Comptes',
    items: [
      { label: 'Utilisateurs', to: ADMIN_ROUTES.users, icon: Users },
      { label: 'Demandes fournisseurs', to: ADMIN_ROUTES.suppliers, icon: Store, badge: 'pendingRequests' },
    ],
  },
  {
    title: 'Catalogue et ventes',
    items: [
      { label: 'Catégories', to: ADMIN_ROUTES.categories, icon: Tags },
      { label: 'Produits', to: ADMIN_ROUTES.products, icon: Package, badge: 'pendingProducts' },
      { label: 'Commandes', to: ADMIN_ROUTES.orders, icon: Receipt },
    ],
  },
  {
    title: 'Compte',
    items: [{ label: 'Paramètres', to: ADMIN_ROUTES.settings, icon: Settings }],
  },
];

/** The navigation entry for a path (longest match), for the breadcrumb. */
export const findAdminPage = (pathname) => findNavigationPage(adminNavigation, pathname);

/** Where an admin notification leads. */
const adminNotificationLink = (notification) =>
  notification.orderId
    ? `${ADMIN_ROUTES.orders}?commande=${notification.orderId}`
    : notification.productId
    ? `${ADMIN_ROUTES.products}?produit=${notification.productId}`
    : notification.supplierId
      ? `${ADMIN_ROUTES.suppliers}?fournisseur=${notification.supplierId}`
      : ADMIN_ROUTES.dashboard;

/** The administration area, for layouts/DashboardLayout. */
export const adminArea = {
  label: 'Administration',
  home: ADMIN_ROUTES.dashboard,
  navigation: adminNavigation,
  sidebarLabel: 'Navigation de l’administration',
  storageKey: 'soukpro.admin.sidebar',
  findPage: findAdminPage,
  roleLabel: 'Administrateur',
  settingsTo: ADMIN_ROUTES.settings,
  notificationLink: adminNotificationLink,
};
