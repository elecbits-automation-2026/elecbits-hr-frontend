import { useQuery } from '@tanstack/react-query';

import * as locationsApi from '@services/api/locations.api.service';
import { queryKeys } from '@constants/Common/queryKeys.constants';

/** The HR-managed office locations. */
export const useLocations = () => {
  const q = useQuery({ queryKey: queryKeys.locations(), queryFn: locationsApi.list });
  return { locations: q.data, isLoadingLocations: q.isLoading, locationsError: q.error };
};
