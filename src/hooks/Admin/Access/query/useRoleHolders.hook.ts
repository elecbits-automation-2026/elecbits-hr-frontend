import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as accessApi from '@services/api/access.api.service';

/** Who holds one role. */
export const useRoleHolders = (roleId: string) => {
  const q = useQuery({
    queryKey: queryKeys.roleHolders(roleId),
    queryFn: () => accessApi.listRoleHolders(roleId),
  });
  return { holders: q.data, isLoadingHolders: q.isLoading };
};
