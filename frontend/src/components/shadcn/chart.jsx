import { createContext, useContext, useId, useMemo } from 'react';
import * as RechartsPrimitive from 'recharts';
import { usePrefersReducedMotion } from 'hooks/usePrefersReducedMotion';
import { cn } from 'lib/utils';

// shadcn/ui Chart (Recharts 3), adapted (see README.md).
//
// `config`: { [dataKey]: { label, color } }, where color is a CSS color,
// usually a token: 'rgb(var(--color-chart-1))'. Each entry becomes a
// `--color-<key>` variable on the container, so series use
// fill="var(--color-<key>)". Values and labels always use text tokens,
// never the series color.

const ChartContext = createContext(null);

export function useChart() {
  const context = useContext(ChartContext);
  if (!context) throw new Error('useChart must be used inside <ChartContainer>.');
  return context;
}

/**
 * Props that make a Recharts series draw in (bars grow, lines trace) unless
 * the user prefers reduced motion. Spread on <Bar>, <Line>, <Area>, <Pie>.
 */
export function useChartAnimation() {
  const reduced = usePrefersReducedMotion();
  return useMemo(
    () => ({ isAnimationActive: !reduced, animationDuration: 900, animationEasing: 'ease-out' }),
    [reduced]
  );
}

export function ChartContainer({ id, className, children, config, ...props }) {
  const uniqueId = useId();
  const chartId = `chart-${id ?? uniqueId.replace(/:/g, '')}`;

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-chart={chartId}
        className={cn(
          'flex aspect-video justify-center text-meta',
          '[&_.recharts-cartesian-axis-tick_text]:fill-content-muted [&_.recharts-cartesian-grid_line]:stroke-border',
          '[&_.recharts-curve.recharts-tooltip-cursor]:stroke-line-strong [&_.recharts-rectangle.recharts-tooltip-cursor]:fill-muted/70',
          "[&_.recharts-polar-grid_[stroke='#ccc']]:stroke-border [&_.recharts-reference-line_line]:stroke-line-strong",
          '[&_.recharts-dot[stroke="#fff"]]:stroke-surface-raised [&_.recharts-sector]:outline-none [&_.recharts-surface]:outline-none',
          '[&_.recharts-layer]:outline-none',
          className
        )}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        <RechartsPrimitive.ResponsiveContainer>{children}</RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  );
}

function ChartStyle({ id, config }) {
  const colors = Object.entries(config).filter(([, item]) => item.color);
  if (!colors.length) return null;
  const css = `[data-chart=${id}] {\n${colors.map(([key, item]) => `  --color-${key}: ${item.color};`).join('\n')}\n}`;
  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}

export const ChartTooltip = RechartsPrimitive.Tooltip;
export const ChartLegend = RechartsPrimitive.Legend;

function configFor(config, payload, key) {
  if (!payload || typeof payload !== 'object') return undefined;
  const inner = payload.payload && typeof payload.payload === 'object' ? payload.payload : undefined;
  let configKey = key;
  if (typeof payload[key] === 'string') configKey = payload[key];
  else if (inner && typeof inner[key] === 'string') configKey = inner[key];
  return config[configKey] ?? config[key];
}

/**
 * Tooltip body: a title (the x value) and one row per series with its
 * color key, label and value. `formatter(value, name, item)` formats the
 * value (e.g. formatPrice); `indicator`: dot | line.
 */
export function ChartTooltipContent({
  active,
  payload,
  label,
  className,
  indicator = 'dot',
  hideLabel = false,
  hideIndicator = false,
  labelFormatter,
  formatter,
  nameKey,
  labelKey,
}) {
  const { config } = useChart();

  if (!active || !payload?.length) return null;

  const first = payload[0];
  const titleConfig = configFor(config, first, `${labelKey ?? first?.dataKey ?? first?.name ?? 'value'}`);
  const titleValue = !labelKey && typeof label === 'string' ? config[label]?.label ?? label : titleConfig?.label;
  const title = labelFormatter ? labelFormatter(label ?? titleValue, payload) : titleValue;

  return (
    <div className={cn('grid min-w-[9rem] gap-1.5 rounded-control border border-border bg-popover px-3 py-2 text-meta shadow-overlay', className)}>
      {!hideLabel && title && <div className="font-semibold text-content">{title}</div>}
      <div className="grid gap-1">
        {payload.map((item) => {
          const key = `${nameKey ?? item.name ?? item.dataKey ?? 'value'}`;
          const itemConfig = configFor(config, item, key);
          const color = item.payload?.fill ?? item.color;
          return (
            <div key={`${item.dataKey}-${key}`} className="flex items-center gap-2">
              {!hideIndicator && (
                <span
                  className={cn('shrink-0 rounded-[2px]', indicator === 'dot' ? 'h-2.5 w-2.5' : 'h-3 w-1')}
                  style={{ backgroundColor: color }}
                  aria-hidden="true"
                />
              )}
              <span className="text-content-secondary">{itemConfig?.label ?? item.name}</span>
              <span className="ms-auto ps-3 font-semibold tabular-nums text-content">
                {formatter ? formatter(item.value, item.name, item) : item.value?.toLocaleString('fr-FR')}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Legend: color key + label for each series, from the chart config. */
export function ChartLegendContent({ className, payload, verticalAlign = 'bottom', nameKey, hideIcon = false }) {
  const { config } = useChart();
  if (!payload?.length) return null;

  return (
    <ul
      className={cn(
        'flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5',
        verticalAlign === 'top' ? 'pb-3' : 'pt-3',
        className
      )}
    >
      {payload
        .filter((item) => item.type !== 'none')
        .map((item) => {
          const key = `${nameKey ?? item.dataKey ?? 'value'}`;
          const itemConfig = configFor(config, item, key);
          return (
            <li key={item.value} className="flex items-center gap-1.5 text-meta text-content-secondary">
              {!hideIcon && (
                <span className="h-2.5 w-2.5 shrink-0 rounded-[2px]" style={{ backgroundColor: item.color }} aria-hidden="true" />
              )}
              {itemConfig?.label ?? item.value}
            </li>
          );
        })}
    </ul>
  );
}
