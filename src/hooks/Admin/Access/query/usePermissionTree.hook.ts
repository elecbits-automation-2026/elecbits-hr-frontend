import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as accessApi from '@services/api/access.api.service';

/** The permission catalogue as a tree of groups. */
export const usePermissionTree = () => {
  const q = useQuery({ queryKey: queryKeys.permissionTree(), queryFn: accessApi.hierarchy });
  return {
    permissionTree: q.data,
    isLoadingPermissionTree: q.isLoading,
    permissionTreeError: q.error,
  };
};
