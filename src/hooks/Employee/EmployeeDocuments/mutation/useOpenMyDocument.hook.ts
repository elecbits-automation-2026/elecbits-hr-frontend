import { useMutation } from '@tanstack/react-query';

import * as employeeDocumentsApi from '@services/api/employeeDocuments.api.service';
import { openFile } from '@utils/download';

/** Open one of the caller's own documents in a new tab. */
export const useOpenMyDocument = () => {
  const m = useMutation({
    mutationFn: (id: string) => employeeDocumentsApi.mineFile(id).then(openFile),
    meta: { errorToast: true },
  });
  return { openMyDocument: m.mutate, isOpeningMyDocument: m.isPending };
};
