// Dashboard and statistics charts (Recharts through components/shadcn/chart).
// Each one sits inside a <ChartCard>, which provides the title, the
// loading / empty / error states and the "Voir les données" table.
// Colors: chart-1…5 tokens in fixed order; values use text tokens.
import { Bar, BarChart, CartesianGrid, Cell, Label, Line, LineChart, Pie, PieChart, XAxis, YAxis } from 'recharts';
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  useChartAnimation,
} from 'components/shadcn/chart';
import { ORDER_STATUS_GROUPS } from 'data/orderStatuses';
import { formatCompactNumber, formatNumber, formatPriceRounded } from 'utils/format';

const series = (n) => `rgb(var(--color-chart-${n}))`;
const axisProps = { tickLine: false, axisLine: false, tickMargin: 8 };

/** Vertical bars per month. `dataKey`: orders | revenue (money axis and tooltip). */
export function MonthlyBarChart({ data, dataKey = 'orders', label = 'Commandes', money = false }) {
  const animation = useChartAnimation();
  const config = { [dataKey]: { label, color: series(1) } };
  const format = money ? formatPriceRounded : formatNumber;
  return (
    <ChartContainer config={config} className="aspect-auto h-full w-full">
      <BarChart data={data} margin={{ top: 8, right: 8, left: money ? 4 : -12, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" {...axisProps} />
        <YAxis {...axisProps} allowDecimals={false} width={money ? 52 : 36} tickFormatter={money ? formatCompactNumber : undefined} />
        <ChartTooltip cursor content={<ChartTooltipContent formatter={(value) => format(value)} />} />
        <Bar dataKey={dataKey} fill={`var(--color-${dataKey})`} radius={[4, 4, 0, 0]} maxBarSize={40} {...animation} />
      </BarChart>
    </ChartContainer>
  );
}

const registrationsConfig = {
  merchants: { label: 'Commerçants', color: series(1) },
  suppliers: { label: 'Fournisseurs', color: series(2) },
};

/** New merchants vs suppliers per month (two lines, legend). */
export function RegistrationsChart({ data }) {
  const animation = useChartAnimation();
  return (
    <ChartContainer config={registrationsConfig} className="aspect-auto h-full w-full">
      <LineChart data={data} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="label" {...axisProps} />
        <YAxis {...axisProps} allowDecimals={false} width={36} />
        <ChartTooltip cursor content={<ChartTooltipContent indicator="line" />} />
        <ChartLegend content={<ChartLegendContent />} />
        {Object.keys(registrationsConfig).map((key) => (
          <Line
            key={key}
            dataKey={key}
            type="monotone"
            stroke={`var(--color-${key})`}
            strokeWidth={2}
            dot={{ r: 4, strokeWidth: 2 }}
            activeDot={{ r: 5 }}
            {...animation}
          />
        ))}
      </LineChart>
    </ChartContainer>
  );
}

/** Order statuses folded into the business groups the definitions use. */
export const STATUS_GROUPS = [
  { key: 'pending', label: 'En attente', statuses: ORDER_STATUS_GROUPS.pending, color: series(2) },
  { key: 'inProgress', label: 'En cours', statuses: ORDER_STATUS_GROUPS.inProgress, color: series(1) },
  { key: 'delivered', label: 'Livrées', statuses: ORDER_STATUS_GROUPS.delivered, color: series(3) },
  { key: 'closed', label: 'Refusées ou annulées', statuses: ORDER_STATUS_GROUPS.closed, color: series(4) },
];

/** `byStatus`: [{ status, count }] → [{ key, label, count, color }] per business group. */
export const groupByStatus = (byStatus) =>
  STATUS_GROUPS.map((group) => ({
    ...group,
    count: byStatus.filter((item) => group.statuses.includes(item.status)).reduce((sum, item) => sum + item.count, 0),
  }));

const statusConfig = Object.fromEntries(STATUS_GROUPS.map((group) => [group.key, { label: group.label, color: group.color }]));

/** Donut of orders per business group, total in the middle, legend with counts and shares. */
export function OrdersByStatusChart({ byStatus }) {
  const animation = useChartAnimation();
  const groups = groupByStatus(byStatus);
  const total = groups.reduce((sum, group) => sum + group.count, 0);
  return (
    <div className="flex h-full flex-col items-center justify-center gap-5 sm:flex-row sm:gap-8">
      <ChartContainer config={statusConfig} className="aspect-square h-48 w-48 shrink-0">
        <PieChart>
          <ChartTooltip content={<ChartTooltipContent hideLabel nameKey="key" />} />
          <Pie
            data={groups}
            dataKey="count"
            nameKey="key"
            innerRadius="62%"
            outerRadius="100%"
            stroke="rgb(var(--color-surface-raised))"
            strokeWidth={2}
            {...animation}
          >
            {groups.map((group) => (
              <Cell key={group.key} fill={`var(--color-${group.key})`} />
            ))}
            <Label
              content={({ viewBox }) =>
                viewBox?.cx ? (
                  <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle">
                    <tspan x={viewBox.cx} y={viewBox.cy - 6} className="fill-content text-h2 font-bold">
                      {formatNumber(total)}
                    </tspan>
                    <tspan x={viewBox.cx} y={viewBox.cy + 16} className="fill-content-muted text-meta">
                      commandes
                    </tspan>
                  </text>
                ) : null
              }
            />
          </Pie>
        </PieChart>
      </ChartContainer>
      <ul className="grid w-full max-w-xs gap-2.5">
        {groups.map((group) => (
          <li key={group.key} className="flex items-center gap-2.5 text-small">
            <span className="h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ backgroundColor: group.color }} aria-hidden="true" />
            <span className="text-content-secondary">{group.label}</span>
            <span className="ms-auto font-semibold tabular-nums text-content">{formatNumber(group.count)}</span>
            <span className="w-11 text-end tabular-nums text-content-muted">
              {total ? Math.round((group.count / total) * 100) : 0} %
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Horizontal bars for a ranking (top suppliers, categories, cities).
 * `data`: [{ [nameKey], [dataKey] }], biggest first; `money` formats the
 * values in dirhams. Long names are cut on the axis, full in the tooltip.
 */
export function RankingBarChart({ data, dataKey, nameKey = 'name', label, money = false, color = 1 }) {
  const animation = useChartAnimation();
  const config = { [dataKey]: { label, color: series(color) } };
  const format = money ? formatPriceRounded : formatNumber;
  const shorten = (text) => (text.length > 18 ? `${text.slice(0, 17)}…` : text);
  return (
    <ChartContainer config={config} className="aspect-auto h-full w-full">
      <BarChart data={data} layout="vertical" margin={{ top: 0, right: 12, left: 0, bottom: 0 }}>
        <CartesianGrid horizontal={false} />
        <XAxis type="number" {...axisProps} allowDecimals={false} tickFormatter={money ? formatCompactNumber : undefined} />
        <YAxis type="category" dataKey={nameKey} {...axisProps} width={128} tickFormatter={shorten} />
        <ChartTooltip cursor content={<ChartTooltipContent formatter={(value) => format(value)} />} />
        <Bar dataKey={dataKey} fill={`var(--color-${dataKey})`} radius={[0, 4, 4, 0]} maxBarSize={28} {...animation} />
      </BarChart>
    </ChartContainer>
  );
}
