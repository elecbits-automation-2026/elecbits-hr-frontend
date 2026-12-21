/** Wire types for the feedback API (mirrors the backend Zod schemas field for field). */

export type FeedbackType = 'appreciation' | 'concern';

/** Drafted by the system from evidence, reviewed and sent by a human. */
export interface FeedbackNote {
  id: string;
  employee: { id: string; name: string };
  author: { id: string; name: string };
  type: FeedbackType;
  body: string;
  evidence: string | null;
  createdAt: string;
}

export interface CreateFeedbackInput {
  employeeId: string;
  type: FeedbackType;
  body: string;
  evidence?: string;
}

/** A person's notes for their manager or HR, the body only for the sender. */
export interface FeedbackNoteHistory {
  id: string;
  type: 'appreciation' | 'concern';
  author: { id: string; name: string };
  body: string | null;
  createdAt: string;
}
