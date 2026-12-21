import type { AttendanceDay } from '@typeDefs/services/api/attendance.api.service.type';
import type {
  SheetAttendanceCounts,
  SheetPerson,
} from '@typeDefs/components/Employee/MyTeam/PersonSheet.component.type';

export const todayStr = () => new Date().toLocaleDateString('en-CA');
export const niceDate = (d: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString([], {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
export const shortDate = (d: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString([], {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

export const initialsOf = (name: string): string =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');

export const scoreTone = (score: number): string =>
  score >= 70
    ? 'bg-green-50 text-green-700'
    : score >= 40
      ? 'bg-amber-50 text-amber-700'
      : 'bg-red-50 text-red-700';

export const barTone = (p: number): string =>
  p >= 70 ? 'bg-green-500' : p >= 40 ? 'bg-amber-400' : 'bg-red-400';

export const pctTone = (p: number): string =>
  p >= 90 ? 'text-green-700' : p >= 75 ? 'text-amber-600' : 'text-red-600';

export const STATUS_CHIP: Record<SheetPerson['status'], string> = {
  invited: 'bg-violet-50 text-violet-700',
  active: 'bg-green-50 text-green-700',
  exiting: 'bg-red-50 text-red-700',
  inactive: 'bg-slate-100 text-slate-500',
};

/** Attendance this month, up to today. Credit: full day 1, half day 0.5. */
export const attendanceCounts = (days: AttendanceDay[], today: string) => {
  const past = days.filter((d) => d.date <= today);
  const counts: SheetAttendanceCounts = {
    present: past.filter((d) => d.status === 'present').length,
    wfh: past.filter((d) => d.status === 'wfh').length,
    half: past.filter((d) => d.status === 'half_day' || d.status === 'half_leave').length,
    leave: past.filter((d) => d.status === 'leave').length,
    absent: past.filter((d) => d.status === 'absent').length,
  };
  const working = counts.present + counts.wfh + counts.half + counts.leave + counts.absent;
  const attPct = working
    ? Math.round(((counts.present + counts.wfh + counts.half * 0.5) / working) * 100)
    : null;
  return { counts, working, attPct };
};
