/** Wire types for the dailyKpi API (mirrors the backend Zod schemas field for field). */

import type { StripStatus } from '@typeDefs/services/api/performance.api.service.type';

/** Daily KPI alert rules, see the backend daily-kpi service. */
export type DailyKpiAlertCode =
  | 'no_update'
  | 'absent'
  | 'short_day'
  | 'goals_at_risk'
  | 'updates_below_target'
  | 'attainment_below_target';

/** One person's day against the record, derived, never typed in. */
export interface DailyKpiRow {
  employee: { id: string; name: string; employeeCode: string; department: string | null };
  /** False before the joining date, such a day is never judged. */
  employed: boolean;
  attendance: {
    status: string;
    checkInAt: string | null;
    checkOutAt: string | null;
    workedHours: number | null;
    holidayName: string | null;
    remote: boolean;
  };
  update: { status: StripStatus; score: number | null };
  /** The 7 days up to and including the date. */
  strip: Array<{ date: string; status: StripStatus }>;
  recentUpdates: { done: number; workingDays: number };
  /** Average worked hours over the 7 days up to the date (days with hours only). */
  recentHours: { avg: number | null; days: number };
  /** `moved`: goals whose progress the person moved on the date. */
  goals: { count: number; atRisk: number; attainment: number | null; moved: number };
  targets: { kpi: string | null; updatesOnTimePct: number; attainmentPct: number };
  alerts: Array<{ code: DailyKpiAlertCode; title: string }>;
}

export interface DailyKpi {
  date: string;
  shortDayBelowHours: number;
  cycle: { name: string; startDate: string; endDate: string };
  rows: DailyKpiRow[];
}
