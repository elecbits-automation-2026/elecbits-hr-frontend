import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as feedbackApi from '@services/api/feedback.api.service';

/** Send a note (appreciation or concern) to one of my reports. */
export const useSendFeedback = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: feedbackApi.send,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.feedbackSent() });
    },
  });
  return { sendFeedback: m.mutate, isSendingFeedback: m.isPending, sendFeedbackError: m.error };
};
