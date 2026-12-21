import { useMutation } from '@tanstack/react-query';

import * as payrollApi from '@services/api/payroll.api.service';
import { saveFile } from '@utils/download';

/** Downloads one of the caller's payslips as a PDF. */
export const useDownloadMyPayslip = (payslipId: string) => {
  const m = useMutation({
    mutationFn: () => payrollApi.myPayslipPdf(payslipId).then(saveFile),
  });
  return {
    downloadPayslip: m.mutate,
    isDownloadingPayslip: m.isPending,
    downloadPayslipError: m.error,
  };
};
