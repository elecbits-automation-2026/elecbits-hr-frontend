import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as privacyApi from '@services/api/privacy.api.service';

/** Accept a privacy-notice version; the fresh status replaces the cached one. */
export const useAcceptPrivacyNotice = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (version: string) => privacyApi.accept(version),
    onSuccess: (data) => queryClient.setQueryData(queryKeys.privacyStatus(), data),
    onError: () => queryClient.invalidateQueries({ queryKey: queryKeys.privacyStatus() }),
  });
  return {
    acceptPrivacyNotice: m.mutate,
    isAcceptingPrivacyNotice: m.isPending,
    acceptPrivacyNoticeError: m.error,
  };
};
