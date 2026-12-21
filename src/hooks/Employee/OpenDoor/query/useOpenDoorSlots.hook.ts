import { useQuery } from '@tanstack/react-query';

import * as openDoorApi from '@services/api/openDoor.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** Every open-door slot the caller can book. */
export const useOpenDoorSlots = () => {
  const q = useQuery({ queryKey: queryKeys.openDoorSlots(), queryFn: openDoorApi.slots });
  return { slots: q.data, isLoadingSlots: q.isLoading, slotsError: q.error };
};
