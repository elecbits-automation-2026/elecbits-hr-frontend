import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as accessApi from '@services/api/access.api.service';
import type { Role } from '@typeDefs/services/api/access.api.service.type';
import type { RoleBody } from '@typeDefs/hooks/Admin/Access/useSaveRole.hook.type';

/** Creates a role, or updates `role` when one is given. */
export const useSaveRole = (
  role: Role | undefined,
  { onSuccess }: { onSuccess?: () => void } = {},
) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (body: RoleBody) =>
      role ? accessApi.updateRole(role.id, body) : accessApi.createRole(body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.roles() });
      onSuccess?.();
    },
  });
  return { saveRole: m.mutate, isSavingRole: m.isPending, saveRoleError: m.error };
};
