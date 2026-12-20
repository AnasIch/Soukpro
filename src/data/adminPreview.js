import { Package, Store, Users, Wallet } from 'lucide-react';

// DEMO figures for the admin components preview in /design-system only.
// Every number and company name is invented. The real admin reads the
// demo store through services/.
export const adminPreview = {
  stats: [
    { label: 'Fournisseurs approuvés', value: 4, trend: 33.3, icon: Store, tone: 'primary' },
    { label: 'Commerçants', value: 20, trend: 11.1, icon: Users, tone: 'info' },
    { label: 'Produits publiés', value: 34, trend: 6.3, icon: Package, tone: 'accent' },
    { label: 'Chiffre d’affaires livré', value: 184250, format: 'money', trend: -4.2, icon: Wallet, tone: 'success' },
  ],
  ordersPerMonth: [
    { label: 'Juil.', orders: 9 },
    { label: 'Août', orders: 12 },
    { label: 'Sept.', orders: 11 },
    { label: 'Oct.', orders: 15 },
    { label: 'Nov.', orders: 14 },
    { label: 'Déc.', orders: 19 },
  ],
  registrationsPerMonth: [
    { label: 'Juil.', merchants: 2, suppliers: 1 },
    { label: 'Août', merchants: 3, suppliers: 0 },
    { label: 'Sept.', merchants: 2, suppliers: 2 },
    { label: 'Oct.', merchants: 5, suppliers: 1 },
    { label: 'Nov.', merchants: 3, suppliers: 2 },
    { label: 'Déc.', merchants: 5, suppliers: 2 },
  ],
  ordersByStatus: [
    { status: 'PENDING', label: 'En attente', count: 8 },
    { status: 'ACCEPTED', label: 'Acceptée', count: 6 },
    { status: 'PREPARING', label: 'En préparation', count: 5 },
    { status: 'SHIPPED', label: 'Expédiée', count: 6 },
    { status: 'DELIVERED', label: 'Livrée', count: 42 },
    { status: 'REFUSED', label: 'Refusée', count: 5 },
    { status: 'CANCELLED', label: 'Annulée', count: 8 },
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
