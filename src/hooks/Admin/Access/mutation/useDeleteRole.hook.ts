import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as accessApi from '@services/api/access.api.service';

/** Deletes a custom role; stays pending until the role list has refetched. */
export const useDeleteRole = (roleId: string) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: () => accessApi.deleteRole(roleId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.roles() }),
  });
  return { deleteRole: m.mutate, isDeletingRole: m.isPending, deleteRoleError: m.error };
};
