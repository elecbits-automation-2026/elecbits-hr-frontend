import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as departmentsApi from '@services/api/departments.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

export const useCreateDepartment = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: departmentsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.departments() });
    },
  });
  return {
    createDepartment: m.mutate,
    isCreatingDepartment: m.isPending,
    createDepartmentError: m.error,
  };
};
