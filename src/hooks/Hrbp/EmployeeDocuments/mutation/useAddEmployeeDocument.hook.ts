import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { AddEmployeeDocumentInput } from '@typeDefs/services/api/employeeDocuments.api.service.type';
import * as employeeDocumentsApi from '@services/api/employeeDocuments.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Upload a file onto someone's record. */
export const useAddEmployeeDocument = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (input: AddEmployeeDocumentInput) => employeeDocumentsApi.add(input),
    meta: { successMessage: 'Document added' },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.employeeDocuments() });
      queryClient.invalidateQueries({ queryKey: queryKeys.employeeDocumentTypes() });
    },
  });
  return {
    addEmployeeDocument: m.mutate,
    isAddingEmployeeDocument: m.isPending,
    addEmployeeDocumentError: m.error,
  };
};
