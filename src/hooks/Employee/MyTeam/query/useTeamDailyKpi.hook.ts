import { useQuery } from '@tanstack/react-query';

import * as dailyKpiApi from '@services/api/dailyKpi.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The team's Daily KPI rows for one day (`YYYY-MM-DD`). */
export const useTeamDailyKpi = (date: string) => {
  const q = useQuery({
    queryKey: queryKeys.dailyKpi('team', date),
    queryFn: () => dailyKpiApi.team(date),
  });
  return { teamKpi: q.data };
};
