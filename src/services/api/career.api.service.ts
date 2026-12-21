import type {
  CareerTrack,
  CareerTrackNote,
  MyCareer,
  OpenCareerTrackInput,
  PersonCareer,
  TeamCareerRow,
} from '@typeDefs/services/api/career.api.service.type';
import { CAREER_ENDPOINTS } from '@constants/Employee/api/career.api.constants';
import { api } from '@utils/axiosInstance';
/** Career ladder & roadmap conversations, relationship-gated server-side. */

export const mine = async (): Promise<MyCareer> =>
  (await api.get<MyCareer>(CAREER_ENDPOINTS.mine)).data;

export const request = async (): Promise<CareerTrack> =>
  (await api.post<CareerTrack>(CAREER_ENDPOINTS.request)).data;

export const team = async (): Promise<TeamCareerRow[]> =>
  (await api.get<TeamCareerRow[]>(CAREER_ENDPOINTS.team)).data;

export const openTrack = async (input: OpenCareerTrackInput): Promise<CareerTrack> =>
  (await api.post<CareerTrack>(CAREER_ENDPOINTS.tracks, input)).data;

export const closeTrack = async (
  id: string,
  input: { outcome: 'met' | 'closed'; reason?: string },
): Promise<CareerTrack> =>
  (await api.post<CareerTrack>(CAREER_ENDPOINTS.tracksClose(id), input)).data;

/** RM-or-HR only; the employee is notified. */
export const addNote = async (trackId: string, body: string): Promise<CareerTrackNote> =>
  (await api.post<CareerTrackNote>(CAREER_ENDPOINTS.tracksNotes(trackId), { body })).data;

/** One person's history, open track and notes, RM-or-HR. */
export const person = async (employeeId: string): Promise<PersonCareer> =>
  (await api.get<PersonCareer>(CAREER_ENDPOINTS.peopleItem(employeeId))).data;
