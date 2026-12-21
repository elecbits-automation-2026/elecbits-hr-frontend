import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { Policy } from '@typeDefs/services/api/policies.api.service.type';
import * as policiesApi from '@services/api/policies.api.service';
import { invalidatePolicies } from '@hooks/Hrbp/Policies/mutation/invalidatePolicies';

/** Retires a live policy, or restores a retired one. */
export const useRetirePolicy = (policy: Policy) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: () =>
      policy.retiredAt ? policiesApi.restore(policy.id) : policiesApi.retire(policy.id),
    onSuccess: () => invalidatePolicies(queryClient),
  });
  return { toggleRetired: m.mutate, isTogglingRetired: m.isPending, toggleRetiredError: m.error };
};
