import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as employeeDocumentsApi from '@services/api/employeeDocuments.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Take a document off someone's record. */
export const useRemoveEmployeeDocument = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (id: string) => employeeDocumentsApi.remove(id),
    meta: { successMessage: 'Document removed' },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.employeeDocuments() });
      queryClient.invalidateQueries({ queryKey: queryKeys.employeeDocumentTypes() });
    },
  });
  return {
    removeEmployeeDocument: m.mutate,
    isRemovingEmployeeDocument: m.isPending,
    removeEmployeeDocumentError: m.error,
    resetRemoveEmployeeDocument: m.reset,
  };
};
