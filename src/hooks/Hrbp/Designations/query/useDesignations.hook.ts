import { useQuery } from '@tanstack/react-query';

import * as designationsApi from '@services/api/designations.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The HR-managed designation list. `enabled` defaults to true. */
export const useDesignations = (enabled = true) => {
  const q = useQuery({
    queryKey: queryKeys.designations(),
    queryFn: designationsApi.list,
    enabled,
  });
  return { designations: q.data, isLoadingDesignations: q.isLoading, designationsError: q.error };
};
