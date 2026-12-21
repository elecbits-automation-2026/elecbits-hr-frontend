import { useQuery } from '@tanstack/react-query';

import * as openDoorApi from '@services/api/openDoor.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The people a session can be requested from. */
export const useOpenDoorHosts = () => {
  const q = useQuery({ queryKey: queryKeys.openDoorHosts(), queryFn: openDoorApi.hosts });
  return { hosts: q.data };
};
