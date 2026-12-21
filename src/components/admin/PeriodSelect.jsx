import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'components/shadcn/select';
import { STATISTICS_PERIODS } from 'data/statisticsPeriods';

/** The period menu of the Statistiques pages. `value`, `onChange(value)`: see useStatisticsPeriod. */
export function PeriodSelect({ value, onChange }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label="Période" className="h-11 w-auto min-w-[12rem]">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {STATISTICS_PERIODS.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
