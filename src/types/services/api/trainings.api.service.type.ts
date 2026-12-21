/** Wire types for the trainings API (mirrors the backend Zod schemas field for field). */

/** The four learning streams. */
export type TrainingStream = 'compliance' | 'leadership' | 'company' | 'functional';

export type TrainingStatus = 'assigned' | 'completed' | 'cancelled';
