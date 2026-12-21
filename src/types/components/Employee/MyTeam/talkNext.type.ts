import type { TeamMember } from '@typeDefs/services/api/me.api.service.type';

export interface Ranked {
  member: TeamMember;
  score: number;
  reasons: string[];
  attainment: number | null;
  recognitions: number;
  hasTrack: boolean;
}
