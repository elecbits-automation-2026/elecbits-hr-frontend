import { useQuery } from '@tanstack/react-query';

import * as recognitionsApi from '@services/api/recognitions.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The people the caller may nominate (their own reports; HR also sees the top). */
export const useRecognitionDirectory = () => {
  const q = useQuery({
    queryKey: queryKeys.recognitionDirectory(),
    queryFn: recognitionsApi.directory,
  });
  return { nominees: q.data };
};
