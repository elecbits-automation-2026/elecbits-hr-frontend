import type { ProbationReview } from '@typeDefs/services/api/probation.api.service.type';
import { PROBATION_ENDPOINTS } from '@constants/Common/api/probation.api.constants';
import { getFile } from '@services/api/file.api.service';
import type { DownloadedFile } from '@typeDefs/services/api/file.api.service.type';
import { api } from '@utils/axiosInstance';
/**
 * Probation (fixed two months): the RM recommends, HR confirms or ends it;
 * undecided reviews confirm by themselves a week after the date.
 */

export const list = async (): Promise<ProbationReview[]> =>
  (await api.get<ProbationReview[]>(PROBATION_ENDPOINTS.probation)).data;

export const mine = async (): Promise<ProbationReview | null> =>
  (await api.get<ProbationReview | null>(PROBATION_ENDPOINTS.mine)).data;

export const recommend = async (
  id: string,
  input: { recommendation: 'confirm' | 'end'; note: string },
): Promise<ProbationReview> =>
  (await api.post<ProbationReview>(PROBATION_ENDPOINTS.recommend(id), input)).data;

export const decide = async (
  id: string,
  input: {
    decision: 'confirm' | 'end';
    note: string;
    mode?: 'serve' | 'pay_in_lieu';
    lastWorkingDay?: string;
  },
): Promise<ProbationReview> =>
  (await api.post<ProbationReview>(PROBATION_ENDPOINTS.decide(id), input)).data;

/** Save the confirmation letter PDF. */
export const letterPdf = (id: string): Promise<DownloadedFile> =>
  getFile(PROBATION_ENDPOINTS.letter(id), 'confirmation-letter.pdf');
