import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as accessApi from '@services/api/access.api.service';

/** One page of the audit log, newest first; the current page stays while the next loads. */
export const useAuditLog = (search: string, page: number, pageSize: number) => {
  const q = useQuery({
    queryKey: queryKeys.auditLog(search, page, pageSize),
    queryFn: () => accessApi.listAuditLog({ q: search || undefined, page, pageSize }),
    // Keep the current page on screen while the next one loads.
    placeholderData: keepPreviousData,
  });
  return {
    auditLog: q.data,
    isLoadingAuditLog: q.isLoading,
    auditLogError: q.error,
    isAuditLogPlaceholder: q.isPlaceholderData,
  };
};
