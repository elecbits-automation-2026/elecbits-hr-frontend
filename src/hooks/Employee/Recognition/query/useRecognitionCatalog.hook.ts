import { useQuery } from '@tanstack/react-query';

import * as recognitionsApi from '@services/api/recognitions.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The award catalogue, open to everyone. */
export const useRecognitionCatalog = (enabled = true) => {
  const q = useQuery({
    queryKey: queryKeys.recognitionCatalog(),
    queryFn: recognitionsApi.catalog,
    enabled,
  });
  return { catalog: q.data };
};
