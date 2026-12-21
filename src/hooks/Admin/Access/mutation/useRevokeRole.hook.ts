import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as accessApi from '@services/api/access.api.service';

/** Takes a role away from one person. */
export const useRevokeRole = (roleId: string) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (employeeId: string) => accessApi.revokeRole(roleId, employeeId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.roleHolders(roleId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.roles() });
    },
  });
  return { revokeRole: m.mutate, isRevokingRole: m.isPending, revokeRoleError: m.error };
};
