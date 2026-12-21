import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as policiesApi from '@services/api/policies.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Signs the current version of one policy, then reloads my library and HR's tracker. */
export const useAcknowledgePolicy = (policyId: string) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: () => policiesApi.acknowledge(policyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.myPolicies() });
      queryClient.invalidateQueries({ queryKey: queryKeys.hrPolicyTracker() });
    },
  });
  return {
    acknowledgePolicy: m.mutate,
    isAcknowledgingPolicy: m.isPending,
    acknowledgePolicyError: m.error,
  };
};
