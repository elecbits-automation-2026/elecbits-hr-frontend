import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as pipApi from '@services/api/pip.api.service';

/** One person's PIPs, and whether the caller may start one. */
export const usePersonPips = (employeeId: string) => {
  const pips = useQuery({
    queryKey: queryKeys.pips(employeeId),
    queryFn: () => pipApi.list(employeeId),
  });
  const may = useQuery({
    queryKey: queryKeys.pips('can-start', employeeId),
    queryFn: () => pipApi.canStart(employeeId),
  });
  return { pips: pips.data, pipsError: pips.error, canStartPip: may.data === true };
};
