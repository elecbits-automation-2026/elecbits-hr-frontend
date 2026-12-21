import type {
  BackgroundJobRun,
  BackgroundJobsOverview,
} from '@typeDefs/services/api/jobs.api.service.type';
import { JOBS_ENDPOINTS } from '@constants/Admin/api/jobs.api.constants';
import { api } from '@utils/axiosInstance';
/** Background jobs (Admin): the scheduler, recent runs, run now. */

export const overview = async (): Promise<BackgroundJobsOverview> =>
  (await api.get<BackgroundJobsOverview>(JOBS_ENDPOINTS.jobs)).data;

export const runNow = async (name: string): Promise<BackgroundJobRun> =>
  (await api.post<BackgroundJobRun>(JOBS_ENDPOINTS.jobsRun(name))).data;
