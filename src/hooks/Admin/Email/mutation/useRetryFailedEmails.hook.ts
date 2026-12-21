import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as emailApi from '@services/api/email.api.service';

/** Queues every failed email again; the status refetches either way. */
export const useRetryFailedEmails = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: emailApi.retryFailed,
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.adminEmail() }),
  });
  return {
    retryFailedEmails: m.mutate,
    isRetryingEmails: m.isPending,
    retryResult: m.data,
    retryEmailsError: m.error,
  };
};
