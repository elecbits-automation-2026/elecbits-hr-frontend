import type { DirectoryEntry } from '@typeDefs/services/api/common.api.service.type';
import type {
  CreateRecognitionInput,
  DecideRecognitionInput,
  Recognition,
  RecognitionAward,
  RecognitionBoard,
} from '@typeDefs/services/api/recognitions.api.service.type';
import { RECOGNITIONS_ENDPOINTS } from '@constants/Employee/api/recognitions.api.constants';
import { api } from '@utils/axiosInstance';
/**
 * R&R: a manager nominates their own reports (HR: the top people too), HR
 * gives the final approval, the approved-only board; approved awards pay in
 * the next month's payslip.
 */

export const board = async (): Promise<RecognitionBoard> =>
  (await api.get<RecognitionBoard>(RECOGNITIONS_ENDPOINTS.board)).data;

export const mine = async (): Promise<Recognition[]> =>
  (await api.get<Recognition[]>(RECOGNITIONS_ENDPOINTS.mine)).data;

export const sent = async (): Promise<Recognition[]> =>
  (await api.get<Recognition[]>(RECOGNITIONS_ENDPOINTS.sent)).data;

export const pending = async (): Promise<Recognition[]> =>
  (await api.get<Recognition[]>(RECOGNITIONS_ENDPOINTS.pending)).data;

export const catalog = async (): Promise<RecognitionAward[]> =>
  (await api.get<RecognitionAward[]>(RECOGNITIONS_ENDPOINTS.catalog)).data;

export const directory = async (): Promise<DirectoryEntry[]> =>
  (await api.get<DirectoryEntry[]>(RECOGNITIONS_ENDPOINTS.directory)).data;

export const nominate = async (input: CreateRecognitionInput): Promise<Recognition> =>
  (await api.post<Recognition>(RECOGNITIONS_ENDPOINTS.recognitions, input)).data;

export const decide = async (id: string, input: DecideRecognitionInput): Promise<Recognition> =>
  (await api.post<Recognition>(RECOGNITIONS_ENDPOINTS.decide(id), input)).data;
