import { useQuery } from '@tanstack/react-query';

import * as exitsApi from '@services/api/exits.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Every resignation and termination. */
export const useExits = () => {
  const q = useQuery({ queryKey: queryKeys.exits(), queryFn: exitsApi.list });
  return { exits: q.data, isLoadingExits: q.isLoading, exitsError: q.error };
};
