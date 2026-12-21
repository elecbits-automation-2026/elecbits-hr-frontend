import { useQuery } from '@tanstack/react-query';

import * as onboardingDetailsApi from '@services/api/onboardingDetails.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Everyone's onboarding summary (buddy, kit, documents, done), for People → Onboarding. */
export const useOnboardingDetailsList = () => {
  const q = useQuery({
    queryKey: queryKeys.onboardingDetailsList(),
    queryFn: onboardingDetailsApi.list,
  });
  return {
    onboardingList: q.data,
    isLoadingOnboardingList: q.isLoading,
    onboardingListError: q.error,
  };
};
