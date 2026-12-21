import { Link } from 'react-router-dom';
import { StatCard } from 'components/ui';

/**
 * Admin KPI: icon, a value that counts up, label and a small trend.
 * Built on the kit StatCard, with the admin defaults:
 * - `format`: number (default) | money (whole dirhams, " MAD") |
 *   percent (one decimal, " %")
 * - `trend`: change in % vs the previous period; `trendLabel`;
 *   `invertTrend` when going down is good
 * - `icon`: a lucide component (e.g. `icon={Store}`); `tone`
 * - `to`: makes the whole card a link to the matching admin page
 */
export function AdminStatCard({
  label,
  value,
  format = 'number',
  icon: Icon,
  tone = 'primary',
  trend,
  trendLabel = 'vs mois précédent',
  invertTrend = false,
  hint,
  to,
  loading = false,
  className,
}) {
  const linkProps = to ? { as: Link, to, interactive: true } : {};
  return (
    <StatCard
      label={label}
      value={value}
      suffix={format === 'money' ? ' MAD' : format === 'percent' ? ' %' : ''}
      decimals={format === 'percent' ? 1 : 0}
      icon={Icon ? <Icon /> : undefined}
      tone={tone}
      delta={trend}
      deltaLabel={trendLabel}
      invertDelta={invertTrend}
      hint={hint}
      loading={loading}
      className={className}
      {...linkProps}
    />
  );
}
