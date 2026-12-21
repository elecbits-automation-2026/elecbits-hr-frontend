import { useQuery } from '@tanstack/react-query';

import type { OrganizationTreeView } from '@typeDefs/services/api/organizations.api.service.type';
import * as organizationsApi from '@services/api/organizations.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Who reports to whom: the caller's department, or the whole org from the top. */
export const useOrganizationTree = (organizationId: string, view: OrganizationTreeView) => {
  const q = useQuery({
    queryKey: queryKeys.organizationTree(organizationId, view),
    queryFn: () => organizationsApi.getTree(organizationId, view),
  });
  return { tree: q.data, isLoadingTree: q.isLoading, treeError: q.error };
};
