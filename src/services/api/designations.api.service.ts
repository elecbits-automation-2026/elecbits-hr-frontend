import type { Designation } from '@typeDefs/services/api/designations.api.service.type';
import { DESIGNATIONS_ENDPOINTS } from '@constants/Common/api/designations.api.constants';
import { api } from '@utils/axiosInstance';
/**
 * The designation (job title) list. Anyone signed in may read it; changes need
 * designation:create / designation:update / designation:delete.
 */

export const list = async (): Promise<Designation[]> =>
  (await api.get<Designation[]>(DESIGNATIONS_ENDPOINTS.designations)).data;

export const create = async (name: string): Promise<Designation> =>
  (await api.post<Designation>(DESIGNATIONS_ENDPOINTS.designations, { name })).data;

export const rename = async ({ id, name }: { id: string; name: string }): Promise<Designation> =>
  (await api.patch<Designation>(DESIGNATIONS_ENDPOINTS.byId(id), { name })).data;

export const remove = async (id: string): Promise<void> => {
  await api.delete(DESIGNATIONS_ENDPOINTS.byId(id));
};
