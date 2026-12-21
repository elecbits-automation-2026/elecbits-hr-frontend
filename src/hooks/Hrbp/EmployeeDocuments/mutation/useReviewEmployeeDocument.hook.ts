import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { ReviewEmployeeDocumentVars } from '@typeDefs/hooks/Hrbp/EmployeeDocuments/useReviewEmployeeDocument.hook.type';
import * as employeeDocumentsApi from '@services/api/employeeDocuments.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Verify a document, or reject it with a reason. */
export const useReviewEmployeeDocument = () => {
  const queryClient = useQueryClient();
  const m = useMutation({
    mutationFn: ({ id, ...input }: ReviewEmployeeDocumentVars) =>
      employeeDocumentsApi.review(id, input),
    meta: { errorToast: true, successMessage: 'Document updated' },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.employeeDocuments() }),
  });
  return { reviewEmployeeDocument: m.mutate, isReviewingEmployeeDocument: m.isPending };
};
