import type {
  CreateOpenDoorRequestInput,
  OpenDoorHost,
  OpenDoorMe,
  OpenDoorRequests,
  OpenDoorSlot,
  OpenDoorSlotType,
} from '@typeDefs/services/api/openDoor.api.service.type';
import { OPEN_DOOR_ENDPOINTS } from '@constants/Employee/api/openDoor.api.constants';
import { api } from '@utils/axiosInstance';
/**
 * Open door: HR and department heads publish times they are free to talk;
 * anyone books a seat. The topic is seen by the slot's owner only. When no
 * slot suits, a session can be REQUESTED, of a host, or of whoever handles
 * your named concern; they offer a time or decline.
 */

export const slots = async (): Promise<OpenDoorSlot[]> =>
  (await api.get<OpenDoorSlot[]>(OPEN_DOOR_ENDPOINTS.slots)).data;

export const me = async (): Promise<OpenDoorMe> =>
  (await api.get<OpenDoorMe>(OPEN_DOOR_ENDPOINTS.me)).data;

export const createSlot = async (input: {
  date: string;
  startTime: string;
  endTime: string;
  capacity?: number;
  slotType?: OpenDoorSlotType;
  note?: string;
}): Promise<OpenDoorMe> => (await api.post<OpenDoorMe>(OPEN_DOOR_ENDPOINTS.slots, input)).data;

/** The owner changes a live slot's type and/or note (null clears the note). */
export const updateSlot = async (
  id: string,
  input: { slotType?: OpenDoorSlotType; note?: string | null },
): Promise<OpenDoorMe> =>
  (await api.patch<OpenDoorMe>(OPEN_DOOR_ENDPOINTS.slotsItem(id), input)).data;

export const cancelSlot = async (id: string): Promise<OpenDoorMe> =>
  (await api.post<OpenDoorMe>(OPEN_DOOR_ENDPOINTS.slotsCancel(id))).data;

export const book = async (id: string, topic?: string): Promise<void> => {
  await api.post(OPEN_DOOR_ENDPOINTS.slotsBook(id), topic ? { topic } : {});
};

export const cancelBooking = async (id: string): Promise<OpenDoorMe> =>
  (await api.post<OpenDoorMe>(OPEN_DOOR_ENDPOINTS.bookingsCancel(id))).data;

export const mark = async (id: string, status: 'done' | 'no_show'): Promise<OpenDoorMe> =>
  (await api.post<OpenDoorMe>(OPEN_DOOR_ENDPOINTS.bookingsMark(id), { status })).data;

// Session requests
export const hosts = async (): Promise<OpenDoorHost[]> =>
  (await api.get<OpenDoorHost[]>(OPEN_DOOR_ENDPOINTS.hosts)).data;

export const requests = async (): Promise<OpenDoorRequests> =>
  (await api.get<OpenDoorRequests>(OPEN_DOOR_ENDPOINTS.requests)).data;

export const createRequest = async (input: CreateOpenDoorRequestInput): Promise<OpenDoorRequests> =>
  (await api.post<OpenDoorRequests>(OPEN_DOOR_ENDPOINTS.requests, input)).data;

export const offerRequest = async (
  id: string,
  input: { date: string; startTime: string; endTime: string; note?: string },
): Promise<OpenDoorRequests> =>
  (await api.post<OpenDoorRequests>(OPEN_DOOR_ENDPOINTS.requestsOffer(id), input)).data;

export const declineRequest = async (id: string, reason: string): Promise<OpenDoorRequests> =>
  (await api.post<OpenDoorRequests>(OPEN_DOOR_ENDPOINTS.requestsDecline(id), { reason })).data;

export const cancelRequest = async (id: string): Promise<OpenDoorRequests> =>
  (await api.post<OpenDoorRequests>(OPEN_DOOR_ENDPOINTS.requestsCancel(id))).data;
