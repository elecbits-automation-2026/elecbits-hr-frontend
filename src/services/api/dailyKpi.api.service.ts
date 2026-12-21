import type { DailyKpi } from '@typeDefs/services/api/dailyKpi.api.service.type';
import { DAILY_KPI_ENDPOINTS } from '@constants/Employee/api/dailyKpi.api.constants';
import { api } from '@utils/axiosInstance';

const get = async (path: string, date: string): Promise<DailyKpi> =>
  (await api.get<DailyKpi>(DAILY_KPI_ENDPOINTS.byId(path), { params: { date } })).data;
/** The Daily KPI page: one day, read from attendance, updates and goals. */

export const mine = (date: string) => get('mine', date);

export const team = (date: string) => get('team', date);

export const org = (date: string) => get('org', date);
