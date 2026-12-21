import { useQuery } from '@tanstack/react-query';

import * as openDoorApi from '@services/api/openDoor.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The caller's open-door view: bookings, own slots, what they may publish, the horizon. */
export const useOpenDoorMe = () => {
  const q = useQuery({ queryKey: queryKeys.openDoorMe(), queryFn: openDoorApi.me });
  return { openDoorMe: q.data };
};
