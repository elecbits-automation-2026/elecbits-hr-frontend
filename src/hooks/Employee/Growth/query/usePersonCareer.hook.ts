import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as careerApi from '@services/api/career.api.service';

/** One report's career card and roadmap notes (RM or HR view). */
export const usePersonCareer = (employeeId: string) => {
  const q = useQuery({
    queryKey: queryKeys.personCareer(employeeId),
    queryFn: () => careerApi.person(employeeId),
  });
  return {
    personCareer: q.data,
    isLoadingPersonCareer: q.isLoading,
    personCareerError: q.error,
  };
};
