import { LayoutDashboard, MessagesSquare, Receipt, Settings, ShoppingCart, Store } from 'lucide-react';
import { findNavigationPage, ROLE_AREAS } from './dashboardNavigation';
import { ROUTES } from './navigation';

// Merchant space sidebar (same shell as the administration and the supplier space).
// `badge`: a live count shown next to the entry (see layouts/MerchantLayout.jsx);
// `badgeLabel`: what it counts, for screen readers (default "en attente").
const BASE = ROLE_AREAS.commercant.to;

export const MERCHANT_ROUTES = {
  dashboard: BASE,
  orders: `${BASE}/commandes`,
  order: (id) => `${BASE}/commandes?commande=${encodeURIComponent(id)}`,
  messages: `${BASE}/messages`,
  settings: `${BASE}/parametres`,
};

export const merchantNavigation = [
  {
    title: 'Achats',
    items: [
      { label: 'Tableau de bord', to: MERCHANT_ROUTES.dashboard, icon: LayoutDashboard, end: true },
      { label: 'Mes commandes', to: MERCHANT_ROUTES.orders, icon: Receipt, badge: 'openOrders', badgeLabel: 'en cours' },
      { label: 'Messages', to: MERCHANT_ROUTES.messages, icon: MessagesSquare, badge: 'unreadMessages', badgeLabel: 'non lus' },
    ],
  },
  {
    title: 'Boutique',
    items: [
      { label: 'Catalogue', to: ROUTES.catalogue, icon: Store, external: true },
      { label: 'Mon panier', to: ROUTES.cart, icon: ShoppingCart, external: true, badge: 'cartLines', badgeLabel: 'produits' },
    ],
  },
  {
    title: 'Compte',
    items: [{ label: 'Paramètres', to: MERCHANT_ROUTES.settings, icon: Settings }],
  },
];

export const findMerchantPage = (pathname) => findNavigationPage(merchantNavigation, pathname);

/** Where a merchant notification leads. */
const merchantNotificationLink = (notification) =>
  notification.conversationId
    ? `${MERCHANT_ROUTES.messages}?conversation=${notification.conversationId}`
    : notification.orderId
      ? MERCHANT_ROUTES.order(notification.orderId)
      : MERCHANT_ROUTES.dashboard;

/** The merchant space, for layouts/DashboardLayout. */
export const merchantArea = {
  label: 'Espace commerçant',
  home: MERCHANT_ROUTES.dashboard,
  navigation: merchantNavigation,
  sidebarLabel: 'Navigation de l’espace commerçant',
  storageKey: 'soukpro.merchant.sidebar',
  findPage: findMerchantPage,
  roleLabel: 'Commerçant',
  settingsTo: MERCHANT_ROUTES.settings,
  notificationLink: merchantNotificationLink,
};
