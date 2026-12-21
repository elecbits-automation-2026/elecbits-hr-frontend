/** Wire types for the openDoor API (mirrors the backend Zod schemas field for field). */

/** HR open door / department head / skip level. */
export type OpenDoorSlotType = 'hr_open_door' | 'dept_head' | 'skip_level';

export interface OpenDoorSlot {
  id: string;
  /** With the owner's title and department, shown on the slot. */
  owner: { id: string; name: string; designation: string | null; department: string | null };
  slotType: OpenDoorSlotType;
  date: string;
  startTime: string;
  endTime: string;
  capacity: number;
  booked: number;
  note: string | null;
  cancelled: boolean;
  /** The caller's own live booking on this slot, if any. */
  myBookingId: string | null;
}

export type OpenDoorBookingStatus = 'booked' | 'done' | 'cancelled' | 'no_show';

export interface OpenDoorOwnerSlot extends OpenDoorSlot {
  bookings: {
    id: string;
    employee: { id: string; name: string };
    topic: string | null;
    status: OpenDoorBookingStatus;
  }[];
}

export interface OpenDoorMe {
  canPublish: boolean;
  /** Slot types the caller may publish, their default first; empty if they cannot. */
  slotTypes: OpenDoorSlotType[];
  horizonDays: number;
  bookings: {
    id: string;
    status: OpenDoorBookingStatus;
    topic: string | null;
    slot: OpenDoorSlot;
  }[];
  slots: OpenDoorOwnerSlot[];
}

/** Who a session request may go to (HR and department heads). */
export interface OpenDoorHost {
  id: string;
  name: string;
  designation: string | null;
}

export type OpenDoorRequestStatus = 'requested' | 'offered' | 'declined' | 'cancelled';

/** "Request a session", to a host, or to whoever handles a named concern. */
export interface OpenDoorRequest {
  id: string;
  employee: { id: string; name: string };
  /** Null for a concern request, the case's handlers answer. */
  host: { id: string; name: string } | null;
  concern: { id: string; code: string } | null;
  preferredFrom: string;
  preferredTo: string;
  topic: string | null;
  status: OpenDoorRequestStatus;
  /** The offered time, once offered. */
  slot: OpenDoorSlot | null;
  declineReason: string | null;
  decidedBy: { id: string; name: string } | null;
  createdAt: string;
}

export interface OpenDoorRequests {
  mine: OpenDoorRequest[];
  incoming: OpenDoorRequest[];
}

export interface CreateOpenDoorRequestInput {
  hostId?: string;
  concernId?: string;
  preferredFrom: string;
  preferredTo: string;
  topic?: string;
}
