/** Wire types for the onboarding API (mirrors the backend Zod schemas field for field). */

export type OnboardingPhase = 'before_start' | 'week_one' | 'first_30';

export type OnboardingTaskOwner = 'employee' | 'hr' | 'manager' | 'admin' | 'ops' | 'payroll';

/** An OPS / payroll joiner task (assets issued, salary + bank on record). */
export interface OnboardingTeamTask {
  taskId: string;
  title: string;
  done: boolean;
  /** Done by the system (payroll: salary + bank are on record). */
  autoDone: boolean;
  /** What was done, the note given with the tick. */
  doneNote: string | null;
  employee: {
    id: string;
    name: string;
    employeeCode: string;
    designation: string | null;
    dateOfJoining: string | null;
  };
}

export interface OnboardingTask {
  id: string;
  seq: number;
  phase: OnboardingPhase;
  taskKey: string;
  title: string;
  owner: OnboardingTaskOwner;
  /** Set on policy-linked steps, completed via the policy ack, never ticked. */
  policyCode: string | null;
  policyId: string | null;
  done: boolean;
  doneAt: string | null;
  doneByName: string | null;
  /** What was done, required with a hand tick (proof). */
  doneNote: string | null;
  /** A document step: completes by uploading the file, not by a tick. */
  needsFile: boolean;
  file: { fileName: string; sizeBytes: number; uploadedAt: string } | null;
  /** Completes on its own from the records (account claimed, payroll set up). */
  auto: boolean;
  /** May this viewer tick (plain step) or upload (document step) it, its owner only. */
  canAct: boolean;
}

export interface OnboardingJourney {
  id: string;
  employee: { id: string; name: string; employeeCode: string };
  startedOn: string;
  dueOn: string;
  status: 'open' | 'done';
  progress: { done: number; total: number };
  tasks: OnboardingTask[];
}

export interface OnboardingQueueRow {
  id: string;
  employee: { id: string; name: string; employeeCode: string };
  startedOn: string;
  dueOn: string;
  status: 'open' | 'done';
  progress: { done: number; total: number };
  /** Days until dueOn; negative = overdue. */
  daysLeft: number;
  /** The phase of the first open step; null once every step is done. */
  currentPhase: OnboardingPhase | null;
  /** HR already nudged this journey today (one nudge a day). */
  nudgedToday: boolean;
}

/** HR overview: the numbers + joiners in the 90-day window with no journey. */
export interface OnboardingOverview {
  stats: { joinedLast90Days: number; inProgress: number; pastDay30: number; done: number };
  noJourney: Array<{
    employee: { id: string; name: string; employeeCode: string };
    status: 'active' | 'invited';
    dateOfJoining: string;
  }>;
}

export interface StartOnboardingInput {
  employeeId: string;
  startedOn?: string;
}
