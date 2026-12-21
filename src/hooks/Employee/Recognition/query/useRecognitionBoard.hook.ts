import { useQuery } from '@tanstack/react-query';

import * as recognitionsApi from '@services/api/recognitions.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The awards board (ranking, recent citations and HR's usage figures). */
export const useRecognitionBoard = (enabled: boolean) => {
  const q = useQuery({
    queryKey: queryKeys.recognitionsBoard(),
    queryFn: recognitionsApi.board,
    enabled,
  });
  return { board: q.data, isLoadingBoard: q.isLoading, boardError: q.error };
};
