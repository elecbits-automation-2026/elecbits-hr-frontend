import type {
  CreateGoalInput,
  Goal,
  LateWorkUpdate,
  MyGoals,
  MyWorkUpdates,
  TeamGoalsRow,
  TeamUpdatesRow,
  UpdateGoalInput,
  WorkUpdate,
} from '@typeDefs/services/api/performance.api.service.type';
import { PERFORMANCE_ENDPOINTS } from '@constants/Employee/api/performance.api.constants';
import { api } from '@utils/axiosInstance';
/**
 * Performance layer: weighted quarterly goals + daily work updates. Goals are
 * set by the RM-or-HR (never by the owner), progress is moved only by the
 * owner; updates are one-per-day upserts, AI-scored server-side when a key is
 * configured (null = unscored, never 0).
 */

export const myGoals = async (): Promise<MyGoals> =>
  (await api.get<MyGoals>(PERFORMANCE_ENDPOINTS.mine)).data;

export const teamGoals = async (): Promise<TeamGoalsRow[]> =>
  (await api.get<TeamGoalsRow[]>(PERFORMANCE_ENDPOINTS.team)).data;

/** One report's FULL goal sheet (RM-or-HR, service-gated). */
export const teamMemberGoals = async (employeeId: string): Promise<MyGoals> =>
  (await api.get<MyGoals>(PERFORMANCE_ENDPOINTS.teamItem(employeeId))).data;

export const createGoal = async (input: CreateGoalInput): Promise<Goal> =>
  (await api.post<Goal>(PERFORMANCE_ENDPOINTS.goals, input)).data;

/** Edit a goal's definition, RM-or-HR, open quarter only. */
export const updateGoal = async (id: string, input: UpdateGoalInput): Promise<Goal> =>
  (await api.patch<Goal>(PERFORMANCE_ENDPOINTS.byId(id), input)).data;

export const deleteGoal = async (id: string): Promise<void> => {
  await api.delete(PERFORMANCE_ENDPOINTS.byId(id));
};

export const updateProgress = async (id: string, progress: number): Promise<Goal> =>
  (await api.patch<Goal>(PERFORMANCE_ENDPOINTS.progress(id), { progress })).data;

export const myUpdates = async (days?: number): Promise<MyWorkUpdates> =>
  (await api.get<MyWorkUpdates>(PERFORMANCE_ENDPOINTS.mine2, { params: { days } })).data;

export const teamUpdates = async (days?: number): Promise<TeamUpdatesRow[]> =>
  (await api.get<TeamUpdatesRow[]>(PERFORMANCE_ENDPOINTS.team2, { params: { days } })).data;

/** One report's recent updates (RM-or-HR, service-gated). */
export const teamMemberUpdates = async (employeeId: string, days?: number): Promise<WorkUpdate[]> =>
  (await api.get<WorkUpdate[]>(PERFORMANCE_ENDPOINTS.teamItem2(employeeId), { params: { days } }))
    .data;

/** Today's update, or, with a past `date`, a late entry for a missed day. */
export const submitUpdate = async (input: {
  note: string;
  goalIds?: string[];
  date?: string;
}): Promise<WorkUpdate> =>
  (await api.post<WorkUpdate>(PERFORMANCE_ENDPOINTS.workUpdates, input)).data;

/** Late entries waiting on the caller (their RM). */
export const lateQueue = async (): Promise<LateWorkUpdate[]> =>
  (await api.get<LateWorkUpdate[]>(PERFORMANCE_ENDPOINTS.late)).data;

export const decideLate = async (
  id: string,
  decision: 'approve' | 'decline',
): Promise<WorkUpdate> =>
  (await api.post<WorkUpdate>(PERFORMANCE_ENDPOINTS.lateDecision(id), { decision })).data;
