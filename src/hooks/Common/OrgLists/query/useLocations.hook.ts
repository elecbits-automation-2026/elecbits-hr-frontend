import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@constants/Common/queryKeys.constants';
import * as locationsApi from '@services/api/locations.api.service';

/** The HR-managed office locations (GET /locations). */
export const useLocations = () => {
  const q = useQuery({ queryKey: queryKeys.locations(), queryFn: locationsApi.list });
  return { locations: q.data };
};
