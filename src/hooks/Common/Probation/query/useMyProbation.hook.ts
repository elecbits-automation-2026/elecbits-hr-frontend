import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as probationApi from '@services/api/probation.api.service';

/** The signed-in employee's own probation review, if any. */
export const useMyProbation = () => {
  const q = useQuery({ queryKey: queryKeys.probation('mine'), queryFn: probationApi.mine });
  return { myProbation: q.data };
};
