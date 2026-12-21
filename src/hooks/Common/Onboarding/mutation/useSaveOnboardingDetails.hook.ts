import { useMutation } from '@tanstack/react-query';

import { useStoreOnboardingDetails } from '@hooks/Common/Onboarding/useStoreOnboardingDetails.hook';
import * as onboardingDetailsApi from '@services/api/onboardingDetails.api.service';
import type {
  OnboardingTarget,
  UpdateOnboardingDetailsInput,
} from '@typeDefs/services/api/onboardingDetails.api.service.type';

/** Save the buddy, kit and onboarded status; the fresh details replace the cached ones. */
export const useSaveOnboardingDetails = (target: OnboardingTarget) => {
  const store = useStoreOnboardingDetails(target);
  const m = useMutation({
    mutationFn: (vars: UpdateOnboardingDetailsInput) => onboardingDetailsApi.update(target, vars),
    onSuccess: store,
  });
  return {
    saveOnboardingDetails: m.mutate,
    isSavingOnboardingDetails: m.isPending,
    saveOnboardingDetailsError: m.error,
  };
};
