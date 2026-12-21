import { useMutation } from '@tanstack/react-query';

import * as attendanceApi from '@services/api/attendance.api.service';

/** The month's attendance as CSV text, with the table's filters. */
export const useExportAttendanceCsv = () => {
  const m = useMutation({
    mutationFn: ({ month, dept, zone }: { month: string; dept?: string; zone?: string }) =>
      attendanceApi.exportCsv(month, dept, zone),
  });
  return { exportCsv: m.mutate, isExportingCsv: m.isPending, exportCsvError: m.error };
};
