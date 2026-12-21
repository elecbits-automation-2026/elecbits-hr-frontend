import { useQuery } from '@tanstack/react-query';

import * as employeeDocumentsApi from '@services/api/employeeDocuments.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The signed-in person's own documents (employee-document:view-own). */
export const useMyDocuments = () => {
  const q = useQuery({
    queryKey: queryKeys.employeeDocuments('me'),
    queryFn: employeeDocumentsApi.listMine,
  });
  return { myDocuments: q.data, isLoadingMyDocuments: q.isLoading, myDocumentsError: q.error };
};
