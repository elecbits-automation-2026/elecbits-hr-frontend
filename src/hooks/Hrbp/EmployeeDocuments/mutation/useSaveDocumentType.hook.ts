import { useMutation, useQueryClient } from '@tanstack/react-query';

import type {
  CreateEmployeeDocumentTypeInput,
  EmployeeDocumentType,
} from '@typeDefs/services/api/employeeDocuments.api.service.type';
import * as employeeDocumentsApi from '@services/api/employeeDocuments.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Add a document type, or save `type` when editing one. */
export const useSaveDocumentType = (type: EmployeeDocumentType | null) => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (input: CreateEmployeeDocumentTypeInput) =>
      type
        ? employeeDocumentsApi.updateType(type.id, input)
        : employeeDocumentsApi.createType(input),
    meta: { successMessage: type ? 'Document type saved' : 'Document type added' },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.employeeDocumentTypes() });
      queryClient.invalidateQueries({ queryKey: queryKeys.employeeDocuments() });
    },
  });
  return {
    saveDocumentType: m.mutate,
    isSavingDocumentType: m.isPending,
    saveDocumentTypeError: m.error,
  };
};
