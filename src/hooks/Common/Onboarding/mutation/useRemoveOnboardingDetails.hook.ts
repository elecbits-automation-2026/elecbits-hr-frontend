import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as onboardingDetailsApi from '@services/api/onboardingDetails.api.service';
import type { OnboardingTarget } from '@typeDefs/services/api/onboardingDetails.api.service.type';

/** Clear a person's onboarding details and every uploaded document. */
export const useRemoveOnboardingDetails = (target: OnboardingTarget) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: () => onboardingDetailsApi.remove(target),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.onboardingDetails() });
      queryClient.invalidateQueries({ queryKey: queryKeys.onboardingDetailsList() });
    },
  });
  return {
    removeOnboardingDetails: m.mutate,
    isRemovingOnboardingDetails: m.isPending,
    removeOnboardingDetailsError: m.error,
  };
};
