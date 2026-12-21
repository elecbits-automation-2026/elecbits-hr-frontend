import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as onboardingDetailsApi from '@services/api/onboardingDetails.api.service';
import type { OnboardingTarget } from '@typeDefs/services/api/onboardingDetails.api.service.type';

/** One person's onboarding details (buddy, kit, onboarded, documents). */
export const useOnboardingDetails = (target: OnboardingTarget) => {
  const q = useQuery({
    queryKey: queryKeys.onboardingDetails(target),
    queryFn: () => onboardingDetailsApi.get(target),
  });
  return {
    onboardingDetails: q.data,
    isLoadingOnboardingDetails: q.isLoading,
    onboardingDetailsError: q.error,
  };
};

/** The people who can be picked as the onboarding buddy; loaded only for an editor. */
export const useBuddyOptions = (target: OnboardingTarget, enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.onboardingDetails(target, 'buddy-options'),
    queryFn: () => onboardingDetailsApi.buddyOptions(target),
    enabled,
  });
  return { buddyOptions: q.data };
};
