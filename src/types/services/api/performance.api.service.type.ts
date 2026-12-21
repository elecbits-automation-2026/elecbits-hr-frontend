/** Wire types for the performance API (mirrors the backend Zod schemas field for field). */

export interface ReviewCycle {
  id: string;
  /** '2026-Q4', ensured lazily, one row per quarter. */
  name: string;
  startDate: string;
  endDate: string;
}

/** CGP goal categories, the quarter score weighs them 50 / 25 / 25. */
export type GoalCategory = 'fundamental' | 'corporate' | 'general';

export interface Goal {
  id: string;
  employeeId: string;
  cycleId: string;
  title: string;
  category: GoalCategory;
  metric: string | null;
  target: string | null;
  weight: number;
  /** 0–100, moved ONLY by the goal's owner. */
  progress: number;
  dueOn: string;
  /** Set = a hiring goal: progress follows the position in Hiring; not editable here. */
  positionId: string | null;
  createdByName: string | null;
  createdAt: string;
}

export interface MyGoals {
  cycle: ReviewCycle;
  goals: Goal[];
  /** 50% Fundamental + 25% Corporate + 25% General, null until a goal exists. */
  attainment: number | null;
  byCategory: Record<GoalCategory, number | null>;
  atRisk: number;
  /** Weights should sum to 100, the UI warns, nothing blocks. */
  weightTotal: number;
  /** The department's KPI text; null when none is set. */
  departmentKpi: string | null;
}

export interface CreateGoalInput {
  employeeId: string;
  title: string;
  category?: GoalCategory;
  metric?: string;
  target?: string;
  weight: number;
  /** Defaults to the cycle's end date. */
  dueOn?: string;
}

export interface TeamGoalsRow {
  employee: { id: string; name: string; employeeCode: string };
  goalCount: number;
  attainment: number | null;
  atRisk: number;
}

export interface WorkUpdate {
  id: string;
  date: string;
  note: string;
  /** 0–100 alignment with OWN goals; null = unscored, NEVER 0 on failure. */
  score: number | null;
  feedback: string | null;
  kpiHits: string[] | null;
  /** Own goals this update is tagged with. */
  goalIds: string[] | null;
  /** null = written on the day; otherwise a late entry for a missed day. */
  lateStatus: 'pending' | 'approved' | 'declined' | null;
  createdAt: string;
  updatedAt: string;
}

/** One day of the update strip, classified by the server. */
export type StripStatus =
  | 'done'
  | 'missed'
  | 'late_pending'
  | 'late_approved'
  | 'leave'
  | 'holiday'
  | 'weekend'
  | 'today'
  | 'not_joined';

/** A late entry waiting for the RM. */
export interface LateWorkUpdate {
  employee: { id: string; name: string };
  update: WorkUpdate;
}

export interface UpdateGoalInput {
  title?: string;
  category?: GoalCategory;
  metric?: string | null;
  target?: string | null;
  weight?: number;
  dueOn?: string;
}

export interface MyWorkUpdates {
  updates: WorkUpdate[];
  scoringEnabled: boolean;
  /** Oldest first, today last. */
  strip: Array<{ date: string; status: StripStatus }>;
  missesThisMonth: number;
  missAllowance: number;
  /** Days back a missed update can still be filled in. */
  lateWindowDays: number;
}

export interface TeamUpdatesRow {
  employee: { id: string; name: string; employeeCode: string };
  updates: WorkUpdate[];
  /** One status per day over the window (the manager's people × days grid). */
  strip: Array<{ date: string; status: StripStatus }>;
  missesThisMonth: number;
  overAllowance: boolean;
}

export interface AwardCatalogEntry {
  name: string;
  cadence: 'any' | 'monthly' | 'quarterly';
  valueInr: number;
  /** May go to several people; the value is split equally. */
  team?: boolean;
}
