import { useQuery } from '@tanstack/react-query';

import * as recognitionsApi from '@services/api/recognitions.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Nominations waiting for HR's final approval. */
export const usePendingRecognitions = () => {
  const q = useQuery({
    queryKey: queryKeys.recognitionsPending(),
    queryFn: recognitionsApi.pending,
  });
  return { pendingNominations: q.data, isLoadingPendingNominations: q.isLoading };
};
