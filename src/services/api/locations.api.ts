import type { Location, LocationInput } from '@app-types/api.types';
import { api } from '@utils/axiosInstance';

/** React Query key shared by every reader of the location list. */
export const LOCATIONS_QUERY_KEY = ['locations'] as const;

/**
 * Company locations: address plus punch zone. Anyone signed in may list them;
 * changes need location:create / location:update / location:delete.
 */
export const locationsApi = {
  list: async (): Promise<Location[]> => (await api.get<Location[]>('/locations')).data,
  create: async (input: LocationInput): Promise<Location> =>
    (await api.post<Location>('/locations', input)).data,
  update: async ({ id, ...input }: Partial<LocationInput> & { id: string }): Promise<Location> =>
    (await api.patch<Location>(`/locations/${id}`, input)).data,
  remove: async (id: string): Promise<void> => {
    await api.delete(`/locations/${id}`);
  },
};
