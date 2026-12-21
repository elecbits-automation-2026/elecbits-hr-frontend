import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as employeesApi from '@services/api/employees.api.service';
import type { EmployeeWithClaim } from '@typeDefs/services/api/employees.api.service.type';

/** Creates an invited record and returns it with its one-time claim link. */
export const useInviteEmployee = ({
  onSuccess,
}: { onSuccess?: (employee: EmployeeWithClaim) => void } = {}) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: employeesApi.invite,
    onSuccess: (employee) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.employees() });
      onSuccess?.(employee);
    },
  });
  return {
    inviteEmployee: m.mutate,
    isInvitingEmployee: m.isPending,
    inviteEmployeeError: m.error,
    resetInviteEmployee: m.reset,
  };
};
