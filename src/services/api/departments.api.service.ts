import type { Department, UnitKind } from '@typeDefs/services/api/departments.api.service.type';
import { DEPARTMENTS_ENDPOINTS } from '@constants/Common/api/departments.api.constants';
import { api } from '@utils/axiosInstance';
/** The org units: divisions, departments and chapters (§2.4). */

export const list = async (): Promise<Department[]> =>
  (await api.get<Department[]>(DEPARTMENTS_ENDPOINTS.departments)).data;

export const create = async (input: {
  name: string;
  kind?: UnitKind;
  parentId?: string;
}): Promise<Department> =>
  (await api.post<Department>(DEPARTMENTS_ENDPOINTS.departments, input)).data;

export const update = async (
  id: string,
  input: { name?: string; kind?: UnitKind; parentId?: string | null },
): Promise<Department> => (await api.patch<Department>(DEPARTMENTS_ENDPOINTS.byId(id), input)).data;
