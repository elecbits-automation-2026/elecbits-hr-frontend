import { useQuery } from '@tanstack/react-query';

import * as employeeDocumentsApi from '@services/api/employeeDocuments.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The kinds of document an employee record can hold. */
export const useDocumentTypes = () => {
  const q = useQuery({
    queryKey: queryKeys.employeeDocumentTypes(),
    queryFn: employeeDocumentsApi.listTypes,
  });
  return {
    documentTypes: q.data,
    isLoadingDocumentTypes: q.isLoading,
    documentTypesError: q.error,
  };
};
