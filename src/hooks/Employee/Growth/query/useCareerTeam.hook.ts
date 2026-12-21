import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as careerApi from '@services/api/career.api.service';

/** Career rows for my reports (the Manager role's My team tab). */
export const useCareerTeam = (enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.careerTeam(),
    queryFn: careerApi.team,
    enabled,
  });
  return { careerTeam: q.data };
};
