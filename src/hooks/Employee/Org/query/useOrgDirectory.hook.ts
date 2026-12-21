import { keepPreviousData, useQuery } from '@tanstack/react-query';

import type { OrgDirectoryFilter } from '@typeDefs/hooks/Employee/Org/useOrgDirectory.hook.type';
import * as organizationsApi from '@services/api/organizations.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';
import { ORG_DIRECTORY_PAGE_SIZE } from '@constants/Employee/org.constants';

/** One page of the organization's employee directory (the page size is fixed). */
export const useOrgDirectory = (
  organizationId: string,
  { search, departmentId, page }: OrgDirectoryFilter,
) => {
  const q = useQuery({
    queryKey: queryKeys.orgDirectory(organizationId, search, departmentId, page),
    queryFn: () =>
      organizationsApi.listEmployees(organizationId, {
        q: search || undefined,
        departmentId: departmentId || undefined,
        page,
        pageSize: ORG_DIRECTORY_PAGE_SIZE,
      }),
    // Keep the current page on screen while the next one loads.
    placeholderData: keepPreviousData,
  });
  return {
    directory: q.data,
    isLoadingDirectory: q.isLoading,
    directoryError: q.error,
    isPreviousDirectoryPage: q.isPlaceholderData,
  };
};
