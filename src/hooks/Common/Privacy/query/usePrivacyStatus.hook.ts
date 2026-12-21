import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as privacyApi from '@services/api/privacy.api.service';

/**
 * Which privacy-notice version the person accepted, for the sign-in gate: cached five minutes, one quick retry, then the
 * caller fails open (don't hold a blank screen through backoff).
 */
export const usePrivacyGateStatus = () => {
  const q = useQuery({
    queryKey: queryKeys.privacyStatus(),
    queryFn: privacyApi.status,
    staleTime: 5 * 60_000,
    retry: 1,
    retryDelay: 500,
  });
  return { privacyStatus: q.data, isLoadingPrivacyStatus: q.isLoading };
};
