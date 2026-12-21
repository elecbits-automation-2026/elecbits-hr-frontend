import { useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import type {
  OnboardingDetails,
  OnboardingTarget,
} from '@typeDefs/services/api/onboardingDetails.api.service.type';

/** Puts fresh onboarding details in the cache and refreshes the HR list. */
export const useStoreOnboardingDetails = (target: OnboardingTarget) => {
  const queryClient = useQueryClient();
  return (fresh: OnboardingDetails) => {
    queryClient.setQueryData(queryKeys.onboardingDetails(target), fresh);
    queryClient.invalidateQueries({ queryKey: queryKeys.onboardingDetailsList() });
  };
};
