import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { AnnexureInput } from '@typeDefs/services/api/payroll.api.service.type';
import * as payrollApi from '@services/api/payroll.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/**
 * The annexure breakup for a CTC; off while `params` is null. `keepPrevious` holds the last
 * breakup on screen while the next one loads (the live preview).
 */
export const useSalaryAnnexure = (
  params: AnnexureInput | null,
  { keepPrevious = false }: { keepPrevious?: boolean } = {},
) => {
  const q = useQuery({
    queryKey: queryKeys.payrollAnnexure(params),
    queryFn: () => payrollApi.annexure(params!),
    enabled: params !== null,
    placeholderData: keepPrevious ? keepPreviousData : undefined,
  });
  return {
    annexure: q.data,
    isFetchingAnnexure: q.isFetching,
    annexureError: q.error,
  };
};
