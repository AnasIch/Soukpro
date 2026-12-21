// Periods of the Statistiques pages (admin and supplier). `from(now)`: the
// start of the period; it always ends now. The figures compare it with the
// period of the same length just before.
const DAY = 24 * 60 * 60 * 1000;

export const STATISTICS_PERIODS = [
  { value: '30j', label: '30 derniers jours', from: (now) => new Date(now.getTime() - 30 * DAY) },
  { value: '3m', label: '3 derniers mois', from: (now) => new Date(now.getFullYear(), now.getMonth() - 2, 1) },
  { value: '6m', label: '6 derniers mois', from: (now) => new Date(now.getFullYear(), now.getMonth() - 5, 1) },
  { value: '12m', label: '12 derniers mois', from: (now) => new Date(now.getFullYear(), now.getMonth() - 11, 1) },
  { value: 'annee', label: 'Depuis le 1er janvier', from: (now) => new Date(now.getFullYear(), 0, 1) },
];

export const DEFAULT_STATISTICS_PERIOD = '6m';
