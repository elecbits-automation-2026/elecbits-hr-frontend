import { useQuery } from '@tanstack/react-query';

import * as policiesApi from '@services/api/policies.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The caller's policy library with each policy's sign-off state. */
export const useMyPolicies = () => {
  const q = useQuery({ queryKey: queryKeys.myPolicies(), queryFn: policiesApi.mine });
  return { policies: q.data, isLoadingPolicies: q.isLoading, policiesError: q.error };
};
