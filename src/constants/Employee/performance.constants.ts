import type {
  CreateGoalInput,
  StripStatus,
} from '@typeDefs/services/api/performance.api.service.type';

export const DAY_MS = 86_400_000;

/** The update strip's colours and words, the server classifies each day. */
export const STRIP_LOOK: Record<StripStatus, { cls: string; label: string }> = {
  done: { cls: 'bg-green-500', label: 'submitted' },
  late_approved: { cls: 'bg-green-300', label: 'filled in late, approved' },
  late_pending: {
    cls: 'bg-amber-200 ring-1 ring-amber-400',
    label: 'filled in late, waiting for your manager',
  },
  missed: {
    cls: 'bg-red-300 hover:bg-red-400 cursor-pointer',
    label: 'missed, click to fill it in',
  },
  leave: { cls: 'bg-sky-200', label: 'on leave' },
  holiday: { cls: 'bg-slate-200', label: 'holiday' },
  weekend: { cls: 'bg-slate-100', label: 'weekend' },
  today: { cls: 'bg-amber-300', label: 'due today' },
  not_joined: { cls: 'bg-transparent', label: 'before you joined' },
};

/** What a grid day reads as, from the manager's side (the strip is the server's). */
export const GRID_LABEL: Record<StripStatus, string> = {
  done: 'update written',
  late_approved: 'filled in late, approved',
  late_pending: 'filled in late, waiting for you',
  missed: 'missed',
  leave: 'on leave',
  holiday: 'holiday',
  weekend: 'weekend',
  today: 'due today',
  not_joined: 'before they joined',
};

/** Wait this long after the last change before saving (arrow keys commit once per press). */
export const PROGRESS_SAVE_DELAY_MS = 300;

export const EMPTY_GOAL: Omit<CreateGoalInput, 'employeeId'> = {
  title: '',
  weight: 25,
  category: 'fundamental',
};
