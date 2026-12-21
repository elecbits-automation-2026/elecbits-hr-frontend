import type { CreatePipInput, Pip } from '@typeDefs/services/api/pip.api.service.type';
import { PIP_ENDPOINTS } from '@constants/Common/api/pip.api.constants';
import { api } from '@utils/axiosInstance';
/**
 * Performance improvement plans: the RM opens one; it runs 60 days at once
 * (HR and the employee are told) and the RM records the outcome at the end.
 */

export const list = async (employeeId?: string): Promise<Pip[]> =>
  (await api.get<Pip[]>(PIP_ENDPOINTS.pips, { params: employeeId ? { employeeId } : {} })).data;

/** The RM, or HR when the person has no RM, and nothing running. */
export const canStart = async (employeeId: string): Promise<boolean> =>
  (await api.get<{ canStart: boolean }>(PIP_ENDPOINTS.canStartItem(employeeId))).data.canStart;

export const create = async (input: CreatePipInput): Promise<Pip> =>
  (await api.post<Pip>(PIP_ENDPOINTS.pips, input)).data;

export const outcome = async (
  id: string,
  input: { outcome: 'passed' | 'extend' | 'not_passed'; note: string },
): Promise<Pip> => (await api.post<Pip>(PIP_ENDPOINTS.outcome(id), input)).data;

export const cancel = async (id: string, note: string): Promise<Pip> =>
  (await api.post<Pip>(PIP_ENDPOINTS.cancel(id), { note })).data;
