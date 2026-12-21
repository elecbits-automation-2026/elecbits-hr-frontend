import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as attendanceApi from '@services/api/attendance.api.service';

/** Company holidays for one year. */
export const useHolidays = (year: number) => {
  const q = useQuery({
    queryKey: queryKeys.holidays(year),
    queryFn: () => attendanceApi.holidays(year),
  });
  return { holidays: q.data };
};
