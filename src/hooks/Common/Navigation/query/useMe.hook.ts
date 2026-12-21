import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as meApi from '@services/api/me.api.service';

/**
 * The signed-in person (GET /me), shared by every section. `staleTime` defaults to a minute;
 * pass `null` for React Query's default (refetch on every mount), as a few screens did before.
 */
export const useMe = (staleTime: number | null = 60_000) => {
  const q = useQuery({
    queryKey: queryKeys.me(),
    queryFn: meApi.get,
    ...(staleTime !== null && { staleTime }),
  });
  return { me: q.data, isLoadingMe: q.isLoading, meError: q.error };
};
