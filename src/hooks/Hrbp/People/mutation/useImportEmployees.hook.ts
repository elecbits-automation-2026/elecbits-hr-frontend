import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as employeesApi from '@services/api/employees.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Checks (dryRun) or runs a CSV import; a real import refreshes the roster. */
export const useImportEmployees = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: employeesApi.importEmployees,
    onSuccess: (result) => {
      if (!result.dryRun) {
        queryClient.invalidateQueries({ queryKey: queryKeys.employees() });
        queryClient.invalidateQueries({ queryKey: queryKeys.employeesIncomplete() });
      }
    },
  });
  return {
    importEmployees: m.mutate,
    isImporting: m.isPending,
    importError: m.error,
    resetImport: m.reset,
  };
};
