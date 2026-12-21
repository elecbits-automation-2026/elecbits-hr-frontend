import type {
  OpenDoorBookingStatus,
  OpenDoorRequest,
  OpenDoorRequestStatus,
  OpenDoorSlot,
  OpenDoorSlotType,
} from '@typeDefs/services/api/openDoor.api.service.type';

export const today = () => new Date().toLocaleDateString('en-CA');
const nowHhmm = () => new Date().toTimeString().slice(0, 5);
export const fmtDay = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });
export const started = (s: OpenDoorSlot) =>
  s.date < today() || (s.date === today() && s.startTime <= nowHhmm());

export const BOOKING_LABEL: Record<OpenDoorBookingStatus, string> = {
  booked: 'Booked',
  done: 'Met',
  cancelled: 'Cancelled',
  no_show: 'No-show',
};
export const BOOKING_CLASS: Record<OpenDoorBookingStatus, string> = {
  booked: 'bg-sky-50 text-sky-700',
  done: 'bg-green-50 text-green-700',
  cancelled: 'bg-slate-100 text-slate-500',
  no_show: 'bg-red-50 text-red-700',
};

/** The old tool's three kinds of open door. */
export const SLOT_TYPE_LABEL: Record<OpenDoorSlotType, string> = {
  hr_open_door: 'HR open door',
  dept_head: 'Department head',
  skip_level: 'Skip level',
};
export const SLOT_TYPE_CLASS: Record<OpenDoorSlotType, string> = {
  hr_open_door: 'bg-sky-50 text-sky-700',
  dept_head: 'bg-violet-50 text-violet-700',
  skip_level: 'bg-orange-50 text-orange-700',
};

/** "Head of Sales · Sales", whatever of title and department is known. */
export const ownerLine = (o: OpenDoorSlot['owner']) =>
  [o.designation, o.department].filter(Boolean).join(' · ');

/** The open-door screens' raw controls (inline rows that don't use the Form fields). */
export const OPEN_DOOR_INPUT_CLASS =
  'w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none';

const DAY_MS = 86_400_000;
/** The local date `n` days from now, `YYYY-MM-DD`. */
export const plusDays = (n: number) =>
  new Date(Date.now() + n * DAY_MS).toLocaleDateString('en-CA');

export const REQUEST_STATUS_LOOK: Record<OpenDoorRequestStatus, { label: string; cls: string }> = {
  requested: { label: 'waiting', cls: 'bg-amber-50 text-amber-700' },
  offered: { label: 'time set', cls: 'bg-green-50 text-green-700' },
  declined: { label: 'declined', cls: 'bg-red-50 text-red-700' },
  cancelled: { label: 'withdrawn', cls: 'bg-slate-100 text-slate-500' },
};

/** "Concern DSP-2026-004" or the host's name, who the request went to. */
export const target = (r: OpenDoorRequest) =>
  r.concern ? `whoever handles ${r.concern.code}` : (r.host?.name ?? '');

export const when = (r: OpenDoorRequest) =>
  r.slot ? `${r.slot.date} · ${r.slot.startTime}–${r.slot.endTime} with ${r.slot.owner.name}` : '';
