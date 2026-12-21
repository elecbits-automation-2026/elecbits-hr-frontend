import { useQuery } from '@tanstack/react-query';

import * as attendanceApi from '@services/api/attendance.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The holidays of one year. */
export const useHolidays = (year: number) => {
  const q = useQuery({
    queryKey: queryKeys.holidays(year),
    queryFn: () => attendanceApi.holidays(year),
  });
  return { holidays: q.data };
};
