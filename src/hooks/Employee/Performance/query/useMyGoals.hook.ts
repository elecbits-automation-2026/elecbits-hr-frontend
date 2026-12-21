import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as performanceApi from '@services/api/performance.api.service';

/** Your own goals for the open quarter. */
export const useMyGoals = () => {
  const q = useQuery({ queryKey: queryKeys.myGoals(), queryFn: performanceApi.myGoals });
  return { myGoals: q.data, isLoadingMyGoals: q.isLoading, myGoalsError: q.error };
};
