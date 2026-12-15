import type { Designation } from '@app-types/api.types';
import { api } from '@utils/axiosInstance';

/** React Query key shared by every reader of the designation list. */
export const DESIGNATIONS_QUERY_KEY = ['designations'] as const;

/**
 * The designation (job title) list. Anyone signed in may read it; changes need
 * designation:create / designation:update / designation:delete.
 */
export const designationsApi = {
  list: async (): Promise<Designation[]> => (await api.get<Designation[]>('/designations')).data,
  create: async (name: string): Promise<Designation> =>
    (await api.post<Designation>('/designations', { name })).data,
  rename: async ({ id, name }: { id: string; name: string }): Promise<Designation> =>
    (await api.patch<Designation>(`/designations/${id}`, { name })).data,
  remove: async (id: string): Promise<void> => {
    await api.delete(`/designations/${id}`);
  },
};
