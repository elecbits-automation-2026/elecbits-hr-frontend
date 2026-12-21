import type {
  CreateFeedbackInput,
  FeedbackNote,
  FeedbackNoteHistory,
} from '@typeDefs/services/api/feedback.api.service.type';
import { FEEDBACK_ENDPOINTS } from '@constants/Employee/api/feedback.api.constants';
import { api } from '@utils/axiosInstance';
/** Feedback notes: system drafts, a human sends; recipients read on Home. */

export const send = async (input: CreateFeedbackInput): Promise<FeedbackNote> =>
  (await api.post<FeedbackNote>(FEEDBACK_ENDPOINTS.feedback, input)).data;

export const mine = async (): Promise<FeedbackNote[]> =>
  (await api.get<FeedbackNote[]>(FEEDBACK_ENDPOINTS.mine)).data;

/** One person's notes, for their RM or HR (body only where you wrote it). */
export const about = async (employeeId: string): Promise<FeedbackNoteHistory[]> =>
  (await api.get<FeedbackNoteHistory[]>(FEEDBACK_ENDPOINTS.aboutItem(employeeId))).data;
