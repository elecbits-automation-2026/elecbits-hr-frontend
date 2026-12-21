import type {
  OpenDoorOwnerSlot,
  OpenDoorSlot,
  OpenDoorSlotType,
} from '@typeDefs/services/api/openDoor.api.service.type';

export type OpenDoorPageProps = {
  /** Drops the page title when it sits inside the Grievances page. */
  embedded?: boolean;
};

/** Run one action; `done` is its success toast. */
export type RunOpenDoorAction = (fn: () => Promise<unknown>, done: string) => void;

export type SlotRowProps = { slot: OpenDoorSlot };

export type NewSlotFormProps = {
  horizonDays: number;
  /** What this person may publish, their default first. */
  slotTypes: OpenDoorSlotType[];
  onDone: () => void;
};

export type MySlotRowProps = {
  slot: OpenDoorOwnerSlot;
  /** What this person may publish; empty means the kind can't be changed. */
  slotTypes: OpenDoorSlotType[];
  busy: boolean;
  run: RunOpenDoorAction;
};
