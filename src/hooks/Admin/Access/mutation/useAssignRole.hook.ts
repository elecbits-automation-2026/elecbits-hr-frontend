import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as accessApi from '@services/api/access.api.service';

/** Gives a role to one person. */
export const useAssignRole = (roleId: string, { onSuccess }: { onSuccess?: () => void } = {}) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (employeeId: string) => accessApi.assignRole(roleId, employeeId),
    onSuccess: () => {
      onSuccess?.();
      queryClient.invalidateQueries({ queryKey: queryKeys.roleHolders(roleId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.roles() });
    },
  });
  return { assignRole: m.mutate, isAssigningRole: m.isPending, assignRoleError: m.error };
};
