import { useMutation } from '@tanstack/react-query';

import * as exitsApi from '@services/api/exits.api.service';
import { saveFile } from '@utils/download';

/** Downloads the relieving / experience letter or the F&F statement. */
export const useExitDocument = (exitId: string) => {
  const m = useMutation({
    mutationFn: (which: 'relieving' | 'experience' | 'statement') =>
      which === 'statement'
        ? exitsApi.statementPdf(exitId).then(saveFile)
        : exitsApi.letterPdf(exitId, which).then(saveFile),
  });
  return { downloadExitDocument: m.mutate, exitDocumentError: m.error };
};
