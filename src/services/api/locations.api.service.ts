import type { Location, LocationInput } from '@typeDefs/services/api/locations.api.service.type';
import { LOCATIONS_ENDPOINTS } from '@constants/Common/api/locations.api.constants';
import { api } from '@utils/axiosInstance';
/**
 * Company locations: address plus punch zone. Anyone signed in may list them;
 * changes need location:create / location:update / location:delete.
 */

export const list = async (): Promise<Location[]> =>
  (await api.get<Location[]>(LOCATIONS_ENDPOINTS.locations)).data;

export const create = async (input: LocationInput): Promise<Location> =>
  (await api.post<Location>(LOCATIONS_ENDPOINTS.locations, input)).data;

export const update = async ({
  id,
  ...input
}: Partial<LocationInput> & { id: string }): Promise<Location> =>
  (await api.patch<Location>(LOCATIONS_ENDPOINTS.byId(id), input)).data;

export const remove = async (id: string): Promise<void> => {
  await api.delete(LOCATIONS_ENDPOINTS.byId(id));
};
