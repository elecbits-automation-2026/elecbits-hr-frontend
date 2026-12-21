import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as exitsApi from '@services/api/exits.api.service';
import type { ExitInterview } from '@typeDefs/services/api/exits.api.service.type';

/** Send my exit interview answers to HR. */
export const useSendExitInterview = (exitId: string) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (answers: ExitInterview) => exitsApi.interview(exitId, answers),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.myExit() });
      queryClient.invalidateQueries({ queryKey: queryKeys.me() });
    },
  });
  return {
    sendInterview: m.mutate,
    isSendingInterview: m.isPending,
    sendInterviewError: m.error,
  };
};
