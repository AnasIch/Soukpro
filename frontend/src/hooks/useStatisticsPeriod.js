import { useSearchParams } from 'react-router-dom';
import { DEFAULT_STATISTICS_PERIOD, STATISTICS_PERIODS } from 'data/statisticsPeriods';

const PARAM = 'periode';

/** The Statistiques period, kept in `?periode=` (the default stays out of the address). */
export function useStatisticsPeriod() {
  const [searchParams, setSearchParams] = useSearchParams();
  const period =
    STATISTICS_PERIODS.find((item) => item.value === searchParams.get(PARAM)) ??
    STATISTICS_PERIODS.find((item) => item.value === DEFAULT_STATISTICS_PERIOD);

  const setPeriod = (value) =>
    setSearchParams(
      (params) => {
        if (value === DEFAULT_STATISTICS_PERIOD) params.delete(PARAM);
        else params.set(PARAM, value);
        return params;
      },
      { replace: true }
    );

  return { period, setPeriod };
}
