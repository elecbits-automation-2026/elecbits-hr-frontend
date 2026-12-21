import type { QueryClient } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Everything the Departments page caches about units, refreshed after any change. */
export const invalidateUnits = (queryClient: QueryClient) => {
  for (const key of [
    queryKeys.departments(),
    queryKeys.employees(),
    queryKeys.employeesIncomplete(),
  ]) {
    queryClient.invalidateQueries({ queryKey: key });
  }
};
