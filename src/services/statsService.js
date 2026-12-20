// Statistics (admin): dashboard figures and the Statistiques page.
// Definitions: revenue = delivered orders only; "en cours" = accepted, in
// preparation or shipped; pending counted apart; refused and cancelled
// never count as revenue.
import { request } from './api';
import { requireAdmin } from './mock/mutations';
import { getSessionUser } from './session';
import { dashboardData, statisticsData } from './statistics';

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
