import type { EmployeeSalary } from '@typeDefs/services/api/employees.api.service.type';
import type {
  Me,
  MyAsset,
  MyExit,
  MyTeam,
  TeamMember,
  UpdateMeInput,
} from '@typeDefs/services/api/me.api.service.type';
import { ME_ENDPOINTS } from '@constants/Common/api/me.api.constants';
import { api } from '@utils/axiosInstance';
/** The signed-in employee's own view, drives which app sections render. */

export const get = async (): Promise<Me> => (await api.get<Me>(ME_ENDPOINTS.me)).data;

export const update = async (input: UpdateMeInput): Promise<Me> =>
  (await api.patch<Me>(ME_ENDPOINTS.me, input)).data;

// Me-scoped: the backend only ever serves the caller's own salary here.
export const getSalary = async (): Promise<EmployeeSalary> =>
  (await api.get<EmployeeSalary>(ME_ENDPOINTS.salary)).data;

export const listAssets = async (): Promise<MyAsset[]> =>
  (await api.get<MyAsset[]>(ME_ENDPOINTS.assets)).data;

/** The caller's chain (reports + approver-only), sanitized server-side. */
export const team = async (): Promise<TeamMember[]> =>
  (await api.get<TeamMember[]>(ME_ENDPOINTS.team)).data;

/** The caller's own manager and teammates, read only (every employee). */
export const myTeam = async (): Promise<MyTeam> =>
  (await api.get<MyTeam>(ME_ENDPOINTS.myTeam)).data;

export const getExit = async (): Promise<MyExit | null> =>
  (await api.get<MyExit | null>(ME_ENDPOINTS.exit)).data;
