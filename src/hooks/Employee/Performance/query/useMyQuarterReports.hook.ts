import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as quarterReportsApi from '@services/api/quarterReports.api.service';

/** Your own quarter reports. */
export const useMyQuarterReports = () => {
  const q = useQuery({
    queryKey: queryKeys.myQuarterReports(),
    queryFn: quarterReportsApi.mine,
  });
  return { myQuarterReports: q.data };
};
