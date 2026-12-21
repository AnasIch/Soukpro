// Statistics: admin dashboard and Statistiques page, and the signed-in supplier's figures.
// Definitions: revenue = delivered orders only; "en cours" = accepted, in
// preparation or shipped; pending counted apart; refused and cancelled
// never count as revenue.
import { request } from './api';
import { requireAdmin, requireMerchant, requireSupplier } from './mock/mutations';
import { getSessionUser } from './session';
import { dashboardData, merchantDashboardData, statisticsData, supplierDashboardData, supplierStatisticsData } from './statistics';

/** GET /admin/stats/dashboard */
export function getDashboardStats() {
  return request({
    path: '/admin/stats/dashboard',
    mock: (db) => {
      requireAdmin(db, getSessionUser());
      return dashboardData(db);
    },
  });
}

/** GET /admin/stats?from=…&to=… (`from`, `to`: Dates) */
export function getStatistics({ from, to }) {
  return request({
    path: `/admin/stats?from=${from.toISOString()}&to=${to.toISOString()}`,
    mock: (db) => {
      requireAdmin(db, getSessionUser());
      return statisticsData(db, { from, to });
    },
  });
}

/** GET /supplier/stats/dashboard: the signed-in supplier's figures. */
export function getMySupplierDashboard() {
  return request({
    path: '/supplier/stats/dashboard',
    mock: (db) => supplierDashboardData(db, requireSupplier(db, getSessionUser()).supplier.id),
  });
}

/** GET /supplier/stats?from=…&to=… (`from`, `to`: Dates) */
export function getMySupplierStatistics({ from, to }) {
  return request({
    path: `/supplier/stats?from=${from.toISOString()}&to=${to.toISOString()}`,
    mock: (db) => supplierStatisticsData(db, requireSupplier(db, getSessionUser()).supplier.id, { from, to }),
  });
}

/** GET /merchant/dashboard: the signed-in merchant's orders and spending. */
export function getMyMerchantDashboard() {
  return request({
    path: '/merchant/dashboard',
    mock: (db) => merchantDashboardData(db, requireMerchant(db, getSessionUser()).id),
  });
}
