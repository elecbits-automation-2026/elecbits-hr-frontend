/** Wire types for the probation API (mirrors the backend Zod schemas field for field). */

import type { Ref } from '@typeDefs/services/api/common.api.service.type';

export interface ProbationReview {
  id: string;
  employee: {
    id: string;
    name: string;
    employeeCode: string;
    designation: string | null;
    department: string | null;
    dateOfJoining: string | null;
  };
  rm: Ref | null;
  dueOn: string;
  /** Confirms by itself when nobody decides (due + 7 days). */
  autoConfirmOn: string;
  status: 'pending' | 'recommended' | 'confirmed' | 'ended';
  recommendation: 'confirm' | 'end' | null;
  recommendationNote: string | null;
  recommendedBy: Ref | null;
  recommendedAt: string | null;
  decidedBy: Ref | null;
  decidedAt: string | null;
  decisionNote: string | null;
  autoConfirmed: boolean;
  exitId: string | null;
  can: { recommend: boolean; decide: boolean; letter: boolean };
  createdAt: string;
}
