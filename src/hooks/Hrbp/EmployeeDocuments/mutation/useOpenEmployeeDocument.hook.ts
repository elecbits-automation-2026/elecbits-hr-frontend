import { useMutation } from '@tanstack/react-query';

import * as employeeDocumentsApi from '@services/api/employeeDocuments.api.service';
import { openFile } from '@utils/download';

/** Open a document's file in a new tab. */
export const useOpenEmployeeDocument = () => {
  const m = useMutation({
    mutationFn: (id: string) => employeeDocumentsApi.file(id).then(openFile),
    meta: { errorToast: true },
  });
  return { openEmployeeDocument: m.mutate, isOpeningEmployeeDocument: m.isPending };
};
