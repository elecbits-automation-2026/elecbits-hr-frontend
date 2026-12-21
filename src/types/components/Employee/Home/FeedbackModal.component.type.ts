import type { FeedbackType } from '@typeDefs/services/api/feedback.api.service.type';

export interface FeedbackDraft {
  recipient: { id: string; name: string };
  type: FeedbackType;
  body: string;
  evidence?: string;
}
