import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as careerApi from '@services/api/career.api.service';

/** My career evidence and roadmap conversation. */
export const useMyCareer = () => {
  const q = useQuery({ queryKey: queryKeys.myCareer(), queryFn: careerApi.mine });
  return { myCareer: q.data, isLoadingMyCareer: q.isLoading, myCareerError: q.error };
};
