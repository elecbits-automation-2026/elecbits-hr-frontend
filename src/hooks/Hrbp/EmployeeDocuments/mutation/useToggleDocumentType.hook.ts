import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ToggleDocumentTypeVars } from '@typeDefs/hooks/Hrbp/EmployeeDocuments/useToggleDocumentType.hook.type';
import * as employeeDocumentsApi from '@services/api/employeeDocuments.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Turn a document type on or off. */
export const useToggleDocumentType = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: ({ id, isActive }: ToggleDocumentTypeVars) =>
      employeeDocumentsApi.updateType(id, { isActive }),
    meta: { errorToast: true },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.employeeDocumentTypes() }),
  });
  return { toggleDocumentType: m.mutate, isTogglingDocumentType: m.isPending };
};
