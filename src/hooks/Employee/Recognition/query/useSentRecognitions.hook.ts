import { useQuery } from '@tanstack/react-query';

import * as recognitionsApi from '@services/api/recognitions.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The nominations the caller sent. */
export const useSentRecognitions = (enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.recognitionsSent(),
    queryFn: recognitionsApi.sent,
    enabled,
  });
  return { sentNominations: q.data, isLoadingSentNominations: q.isLoading };
};
