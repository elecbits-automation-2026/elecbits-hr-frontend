import { useQuery } from '@tanstack/react-query';

import * as meApi from '@services/api/me.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The caller's team, for opening a teammate's sheet. */
export const useMyTeam = (enabled: boolean) => {
  const q = useQuery({ queryKey: queryKeys.myTeam(), queryFn: meApi.team, enabled });
  return { team: q.data };
};
