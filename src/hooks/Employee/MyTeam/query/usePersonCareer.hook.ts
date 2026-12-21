import { useQuery } from '@tanstack/react-query';

import * as careerApi from '@services/api/career.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** One person's growth roadmap and its notes. */
export const usePersonCareer = (employeeId: string) => {
  const q = useQuery({
    queryKey: queryKeys.personCareer(employeeId),
    queryFn: () => careerApi.person(employeeId),
  });
  return { personCareer: q.data };
};
