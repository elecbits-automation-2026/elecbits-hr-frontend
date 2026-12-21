import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as pipApi from '@services/api/pip.api.service';

/** The signed-in employee's own PIPs. */
export const useMyPips = (employeeId: string | undefined) => {
  const q = useQuery({
    queryKey: queryKeys.pips('mine', employeeId),
    queryFn: () => pipApi.list(employeeId),
  });
  return { myPips: q.data };
};
