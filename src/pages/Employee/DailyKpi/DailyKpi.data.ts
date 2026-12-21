/** Static lists and pure helpers for the Daily KPI page. */
import type { DailyKpi, DailyKpiRow } from '@typeDefs/services/api/dailyKpi.api.service.type';
import type { StripStatus } from '@typeDefs/services/api/performance.api.service.type';

export const MAX_DAYS_BACK = 60;
export const todayIso = () => new Date().toLocaleDateString('en-CA');
export const shift = (iso: string, days: number) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toLocaleDateString('en-CA');
};
export const longDate = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
export const time = (iso: string | null) =>
  iso ? new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : '-';

/** Each strip day: a word and a style, never colour alone. */
export const STRIP: Record<StripStatus, { label: string; mark: string; className: string }> = {
  done: {
    label: 'Written',
    mark: '✓',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  late_approved: {
    label: 'Filled in late',
    mark: '✓',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  late_pending: {
    label: 'Late, waiting for the manager',
    mark: '…',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  missed: { label: 'Missed', mark: '✕', className: 'bg-red-50 text-red-700 border-red-200' },
  today: {
    label: 'Not written yet',
    mark: '·',
    className: 'bg-white text-slate-500 border-slate-300 border-dashed',
  },
  leave: { label: 'On leave', mark: '–', className: 'bg-slate-50 text-slate-500 border-slate-200' },
  holiday: {
    label: 'Holiday',
    mark: '–',
    className: 'bg-slate-50 text-slate-500 border-slate-200',
  },
  weekend: {
    label: 'Week off',
    mark: '–',
    className: 'bg-slate-50 text-slate-500 border-slate-200',
  },
  not_joined: {
    label: 'Before joining',
    mark: '–',
    className: 'bg-slate-50 text-slate-500 border-slate-200',
  },
};

const ATTENDANCE_LABEL: Record<string, string> = {
  present: 'Present',
  wfh: 'Remote',
  half_day: 'Half day (no check-out)',
  absent: 'Absent',
  leave: 'On leave',
  half_leave: 'Half-day leave',
  holiday: 'Holiday',
  weekend: 'Week off',
  none: 'No mark yet',
};

export const attendanceText = (r: DailyKpiRow) =>
  r.attendance.status === 'holiday' && r.attendance.holidayName
    ? `Holiday, ${r.attendance.holidayName}`
    : (ATTENDANCE_LABEL[r.attendance.status] ?? r.attendance.status);

export const updateText = (r: DailyKpiRow) =>
  r.update.status === 'done' || r.update.status === 'late_approved'
    ? r.update.score !== null
      ? `Written · ${r.update.score}/100`
      : 'Written · unscored'
    : STRIP[r.update.status].label;

export const has = (r: DailyKpiRow, code: DailyKpiRow['alerts'][number]['code']) =>
  r.alerts.some((a) => a.code === code);

/** Days from the chosen date to the cycle's end (0 on the last day); null once it ended. */
export const daysLeftIn = (data: DailyKpi) => {
  const left = Math.round(
    (Date.parse(`${data.cycle.endDate}T00:00:00`) - Date.parse(`${data.date}T00:00:00`)) /
      86_400_000,
  );
  return left < 0 ? null : left;
};

/** Wrote an update the working day before the chosen date (from the 7-day strip). */
export const wroteYesterday = (r: DailyKpiRow, date: string) => {
  const prev = [...r.strip].reverse().find((s) => s.date < date);
  if (!prev || !['done', 'late_approved', 'missed', 'late_pending'].includes(prev.status))
    return null; // not a working day for them
  return prev.status === 'done' || prev.status === 'late_approved';
};
