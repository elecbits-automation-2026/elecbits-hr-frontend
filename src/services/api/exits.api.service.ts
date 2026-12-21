import type {
  Exit,
  ExitInterview,
  MyExitPage,
} from '@typeDefs/services/api/exits.api.service.type';
import { EXITS_ENDPOINTS } from '@constants/Common/api/exits.api.constants';
import { getFile } from '@services/api/file.api.service';
import type { DownloadedFile } from '@typeDefs/services/api/file.api.service.type';
import { api } from '@utils/axiosInstance';

/**
 * Exits: resignation or termination, the four clearances, the exit
 * interview, and the documents once the F&F is settled.
 */

export const list = async (): Promise<Exit[]> =>
  (await api.get<Exit[]>(EXITS_ENDPOINTS.exits)).data;

export const mine = async (): Promise<MyExitPage> =>
  (await api.get<MyExitPage>(EXITS_ENDPOINTS.mine)).data;

export const team = async (): Promise<Exit[]> => (await api.get<Exit[]>(EXITS_ENDPOINTS.team)).data;

export const get = async (id: string): Promise<Exit> =>
  (await api.get<Exit>(EXITS_ENDPOINTS.byId(id))).data;

export const resign = async (input: {
  reason: string;
  lastWorkingDay?: string;
}): Promise<MyExitPage> => (await api.post<MyExitPage>(EXITS_ENDPOINTS.resign, input)).data;

export const terminate = async (input: {
  employeeId: string;
  reason: string;
  mode: 'serve' | 'pay_in_lieu';
  lastWorkingDay: string;
}): Promise<Exit> => (await api.post<Exit>(EXITS_ENDPOINTS.terminate, input)).data;

export const withdraw = async (id: string): Promise<MyExitPage> =>
  (await api.post<MyExitPage>(EXITS_ENDPOINTS.withdraw(id))).data;

export const acknowledge = async (id: string, handoverPlan: string): Promise<Exit> =>
  (await api.post<Exit>(EXITS_ENDPOINTS.acknowledge(id), { handoverPlan })).data;

export const accept = async (
  id: string,
  input: {
    lastWorkingDay: string;
    shortfallAction?: 'waive' | 'recover';
    shortfallReason?: string;
  },
): Promise<Exit> => (await api.post<Exit>(EXITS_ENDPOINTS.accept(id), input)).data;

export const cancel = async (id: string, reason: string): Promise<Exit> =>
  (await api.post<Exit>(EXITS_ENDPOINTS.cancel(id), { reason })).data;

export const clear = async (
  id: string,
  kind: 'hr' | 'manager' | 'ops',
  note?: string,
): Promise<Exit> => (await api.post<Exit>(EXITS_ENDPOINTS.clear(id), { kind, note })).data;

export const interview = async (id: string, answers: ExitInterview): Promise<MyExitPage> =>
  (await api.post<MyExitPage>(EXITS_ENDPOINTS.interview(id), answers)).data;

export const letterPdf = (id: string, which: 'relieving' | 'experience'): Promise<DownloadedFile> =>
  getFile(EXITS_ENDPOINTS.lettersItem(id, which), `${which}-letter.pdf`);

export const statementPdf = (id: string): Promise<DownloadedFile> =>
  getFile(EXITS_ENDPOINTS.exitsStatement(id), 'full-and-final.pdf');

export const addRecovery = async (
  id: string,
  input: { label: string; amount: number; note?: string },
): Promise<void> => {
  await api.post(EXITS_ENDPOINTS.exitsRecoveries(id), input);
};

export const removeRecovery = async (id: string, recoveryId: string): Promise<void> => {
  await api.delete(EXITS_ENDPOINTS.exitsRecoveriesItem(id, recoveryId));
};
