import type { EmailStatus } from '@typeDefs/services/api/email.api.service.type';
import { EMAIL_ENDPOINTS } from '@constants/Admin/api/email.api.constants';
import { api } from '@utils/axiosInstance';
/** Email delivery (Admin): status, retry what failed, send yourself a test. */

export const status = async (): Promise<EmailStatus> =>
  (await api.get<EmailStatus>(EMAIL_ENDPOINTS.email)).data;

export const retryFailed = async (): Promise<{ requeued: number }> =>
  (await api.post<{ requeued: number }>(EMAIL_ENDPOINTS.emailRetryFailed)).data;

export const sendTest = async (): Promise<{ sentTo: string; driver: 'log' | 'gmail' }> =>
  (await api.post<{ sentTo: string; driver: 'log' | 'gmail' }>(EMAIL_ENDPOINTS.emailTest)).data;
