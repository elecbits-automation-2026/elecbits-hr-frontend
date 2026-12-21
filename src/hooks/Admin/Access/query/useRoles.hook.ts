import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as accessApi from '@services/api/access.api.service';

/** Every role, built-in and custom. */
export const useRoles = () => {
  const q = useQuery({ queryKey: queryKeys.roles(), queryFn: accessApi.listRoles });
  return { roles: q.data, isLoadingRoles: q.isLoading, rolesError: q.error };
};
