/** Variables for the performance mutation hooks. */
export type DecideLateUpdateVars = { id: string; decision: 'approve' | 'decline' };

export type UpdateGoalProgressVars = { id: string; value: number };

export type SubmitWorkUpdateVars = { note: string; goalIds?: string[]; date?: string };
