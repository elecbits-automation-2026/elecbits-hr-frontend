import { useMutation, useQueryClient } from '@tanstack/react-query';

import * as employeeDocumentsApi from '@services/api/employeeDocuments.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Delete a document type nothing is filed under. */
export const useRemoveDocumentType = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: (id: string) => employeeDocumentsApi.removeType(id),
    meta: { successMessage: 'Document type deleted' },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.employeeDocumentTypes() }),
  });
  return {
    removeDocumentType: m.mutate,
    isRemovingDocumentType: m.isPending,
    removeDocumentTypeError: m.error,
    resetRemoveDocumentType: m.reset,
  };
};
