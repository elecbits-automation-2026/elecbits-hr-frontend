import { useQuery } from '@tanstack/react-query';

import * as opsApi from '@services/api/ops.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Every gate pass, open and closed. */
export const useGatePasses = () => {
  const q = useQuery({ queryKey: queryKeys.opsPasses(), queryFn: opsApi.gatePasses });
  return { gatePasses: q.data, isLoadingGatePasses: q.isLoading, gatePassesError: q.error };
};
