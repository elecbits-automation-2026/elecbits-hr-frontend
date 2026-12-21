import { useQuery } from '@tanstack/react-query';

import * as careerApi from '@services/api/career.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Growth rows (awards, roadmap) for the caller's chain. */
export const useCareerTeam = (enabled?: boolean) => {
  const q = useQuery({ queryKey: queryKeys.careerTeam(), queryFn: careerApi.team, enabled });
  return { careerTeam: q.data };
};
