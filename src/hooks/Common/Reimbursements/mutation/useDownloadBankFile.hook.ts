import { useMutation } from '@tanstack/react-query';

import * as reimbursementsApi from '@services/api/reimbursements.api.service';
import { saveFile } from '@utils/download';

/** Save the bank transfer file (.xlsx) of approved claims, optionally for one month. */
export const useDownloadBankFile = (month: string) => {
  const m = useMutation({
    mutationFn: () => reimbursementsApi.bankFile(month || undefined).then(saveFile),
  });
  return {
    downloadBankFile: m.mutate,
    isDownloadingBankFile: m.isPending,
    downloadBankFileError: m.error,
  };
};
