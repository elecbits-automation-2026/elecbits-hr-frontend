import { useQuery } from '@tanstack/react-query';

import type { Tab } from '@typeDefs/pages/Employee/DailyKpi/DailyKpi.page.type';
import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as dailyKpiApi from '@services/api/dailyKpi.api.service';

const fetchers = { me: dailyKpiApi.mine, team: dailyKpiApi.team, org: dailyKpiApi.org };

/** One day's KPI for me, my team or everyone. */
export const useDailyKpi = (tab: Tab, date: string, enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.dailyKpi(tab, date),
    queryFn: () => fetchers[tab](date),
    enabled,
  });
  return { dailyKpi: q.data, isLoadingDailyKpi: q.isLoading, dailyKpiError: q.error };
};
