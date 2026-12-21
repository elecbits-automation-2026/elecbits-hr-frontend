import { useQueryClient } from '@tanstack/react-query';

import type { Exit } from '@typeDefs/services/api/exits.api.service.type';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/**
 * After a change to an exit: seed the changed record (when given) and refetch the list and
 * the open drawer.
 */
export const useRefreshExits = (openId: string | null) => {
  const queryClient = useQueryClient();
  return (e?: Exit) => {
    if (e) queryClient.setQueryData(queryKeys.exit(e.id), e);
    queryClient.invalidateQueries({ queryKey: queryKeys.exits() });
    queryClient.invalidateQueries({ queryKey: queryKeys.exit(openId) });
  };
};
