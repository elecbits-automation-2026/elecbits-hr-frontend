import { useQuery } from '@tanstack/react-query';

import * as employeeDocumentsApi from '@services/api/employeeDocuments.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Everyone's documents, or only `employeeId`'s. */
export const useEmployeeDocuments = (employeeId?: string) => {
  const q = useQuery({
    queryKey: queryKeys.employeeDocuments(employeeId ?? 'everyone'),
    queryFn: () => employeeDocumentsApi.list(employeeId),
  });
  return {
    employeeDocuments: q.data,
    isLoadingEmployeeDocuments: q.isLoading,
    employeeDocumentsError: q.error,
  };
};
