import { useQuery } from '@tanstack/react-query';

import * as employeesApi from '@services/api/employees.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The roster, for picking whose record a document goes on (only when nobody is fixed). */
export const useDocumentPeople = (enabled: boolean) => {
  const q = useQuery({ queryKey: queryKeys.employees(), queryFn: employeesApi.list, enabled });
  return { people: q.data, isLoadingPeople: q.isLoading, peopleError: q.error };
};
