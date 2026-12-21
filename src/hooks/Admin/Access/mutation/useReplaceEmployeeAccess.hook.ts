import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as accessApi from '@services/api/access.api.service';
import type { AccessSelection } from '@typeDefs/services/api/access.api.service.type';

/** Replaces one person's roles and extra permissions with the given selection. */
export const useReplaceEmployeeAccess = (
  employeeId: string,
  { onSuccess }: { onSuccess?: () => void } = {},
) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (selection: AccessSelection) =>
      accessApi.replaceEmployeeAccess(employeeId, selection),
    onSuccess: (data) => {
      onSuccess?.();
      queryClient.setQueryData(queryKeys.employeeAccess(employeeId), data);
      queryClient.invalidateQueries({ queryKey: queryKeys.roles() });
      queryClient.invalidateQueries({ queryKey: queryKeys.roleHolders() });
    },
  });
  return {
    replaceEmployeeAccess: m.mutate,
    isReplacingEmployeeAccess: m.isPending,
    replaceEmployeeAccessError: m.error,
  };
};
