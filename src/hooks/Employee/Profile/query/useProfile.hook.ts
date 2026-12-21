import { useQuery } from '@tanstack/react-query';

import * as meApi from '@services/api/me.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The caller's own profile (`GET /me`). */
export const useProfile = () => {
  const q = useQuery({ queryKey: queryKeys.me(), queryFn: meApi.get });
  return { profile: q.data, isLoadingProfile: q.isLoading, profileError: q.error };
};
