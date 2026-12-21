import { useQuery } from '@tanstack/react-query';

import * as exitsApi from '@services/api/exits.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** One exit, for the drawer; idle while nothing is open. */
export const useExit = (openId: string | null) => {
  const q = useQuery({
    queryKey: queryKeys.exit(openId),
    queryFn: () => exitsApi.get(openId!),
    enabled: !!openId,
  });
  return { exit: q.data, isLoadingExit: q.isLoading, exitError: q.error };
};
