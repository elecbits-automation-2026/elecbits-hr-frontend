import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as probationApi from '@services/api/probation.api.service';

/** The RM recommends confirming or ending a probation, then the reviews refresh. */
export const useRecommendProbation = (
  reviewId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: ({ recommendation, note }: { recommendation: 'confirm' | 'end'; note: string }) =>
      probationApi.recommend(reviewId, { recommendation, note }),
    onSuccess: () => {
      onSuccess?.();
      void queryClient.invalidateQueries({ queryKey: queryKeys.probation() });
    },
  });
  return {
    recommendProbation: m.mutate,
    isRecommendingProbation: m.isPending,
    recommendProbationError: m.error,
  };
};
