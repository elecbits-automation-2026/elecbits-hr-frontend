import { useQuery } from '@tanstack/react-query';

import * as recognitionsApi from '@services/api/recognitions.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Awards in the caller's own name. */
export const useMyRecognitions = (enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.recognitionsMine(),
    queryFn: recognitionsApi.mine,
    enabled,
  });
  return { myAwards: q.data, isLoadingMyAwards: q.isLoading };
};
