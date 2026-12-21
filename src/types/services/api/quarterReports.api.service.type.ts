/** Wire types for the quarterReports API (mirrors the backend Zod schemas field for field). */

import type { GoalCategory } from '@typeDefs/services/api/performance.api.service.type';

export type QuarterBand = 'E3' | 'E2' | 'E1' | 'below';

export interface QuarterCycle {
  name: string;
  startDate: string;
  endDate: string;
  closedAt: string | null;
  closedByName: string | null;
  reportCount: number;
  current: boolean;
}

export interface QuarterReport {
  id: string;
  cycleName: string;
  employee: { id: string; name: string; employeeCode: string };
  rm: { id: string; name: string } | null;
  departmentName: string | null;
  goals: Array<{
    title: string;
    category: GoalCategory;
    weight: number;
    progress: number;
    target: string | null;
    dueOn: string;
  }>;
  byCategory: Record<GoalCategory, number | null>;
  computedScore: number | null;
  computedBand: QuarterBand | null;
  finalScore: number | null;
  finalBand: QuarterBand | null;
  adjustReason: string | null;
  adjustedByName: string | null;
  adjustedAt: string | null;
  updates: { expected: number; submitted: number; monthsOverAllowance: number };
  attendance: {
    workingDays: number;
    present: number;
    wfh: number;
    absent: number;
    leave: number;
    lateIns: number;
    attendancePct: number | null;
  };
  recognitions: number;
  feedback: { appreciation: number; concern: number };
  atRiskGoals: number;
  appraisalEligible: boolean;
}

export interface QuarterTeamOverview {
  rm: { id: string; name: string } | null;
  people: number;
  averageScore: number | null;
  bands: Record<QuarterBand | 'unscored', number>;
}

export interface QuarterView {
  cycle: QuarterCycle;
  reports: QuarterReport[];
  teams: QuarterTeamOverview[];
}
