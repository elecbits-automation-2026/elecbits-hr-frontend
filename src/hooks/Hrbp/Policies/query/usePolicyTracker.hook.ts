import { useQuery } from '@tanstack/react-query';

import * as policiesApi from '@services/api/policies.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Who has acknowledged which ack-required policy. */
export const usePolicyTracker = () => {
  const q = useQuery({ queryKey: queryKeys.hrPolicyTracker(), queryFn: policiesApi.tracker });
  return { tracker: q.data, isLoadingTracker: q.isLoading, trackerError: q.error };
};
