import { useQuery } from '@tanstack/react-query';

import * as opsApi from '@services/api/ops.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Every damage, loss and theft report. */
export const useAssetIncidents = () => {
  const q = useQuery({
    queryKey: queryKeys.opsIncidents(),
    queryFn: opsApi.incidents,
  });
  return { incidents: q.data, isLoadingIncidents: q.isLoading, incidentsError: q.error };
};
