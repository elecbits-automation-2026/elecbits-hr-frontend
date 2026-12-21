import { useQuery } from '@tanstack/react-query';

import * as opsApi from '@services/api/ops.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** OPS setup: the asset categories. */
export const useOpsSetup = () => {
  const q = useQuery({ queryKey: queryKeys.opsSetup(), queryFn: opsApi.setup });
  return { opsSetup: q.data, opsSetupError: q.error };
};
