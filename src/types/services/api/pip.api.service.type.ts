/** Wire types for the pip API (mirrors the backend Zod schemas field for field). */

import type { Ref } from '@typeDefs/services/api/common.api.service.type';

export interface Pip {
  id: string;
  employee: { id: string; name: string; employeeCode: string; designation: string | null };
  rm: Ref;
  /** `pending_hr` is history only, PIPs start active since 2026-11-05. */
  status: 'pending_hr' | 'active' | 'passed' | 'not_passed' | 'cancelled';
  reason: string;
  targets: Array<{ title: string; measure: string }>;
  support: string;
  startOn: string;
  endOn: string;
  extended: boolean;
  outcomeNote: string | null;
  outcomeBy: Ref | null;
  outcomeAt: string | null;
  can: { outcome: boolean; cancel: boolean };
  createdAt: string;
}

export interface CreatePipInput {
  employeeId: string;
  reason: string;
  targets: Pip['targets'];
  support: string;
  startOn?: string;
}
