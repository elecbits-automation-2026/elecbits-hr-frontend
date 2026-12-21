/** Wire types for the policies API (mirrors the backend Zod schemas field for field). */

export type PolicyCategory = 'conduct' | 'handbook' | 'performance' | 'time' | 'culture' | 'other';

/** ok = signed the current version; stale = signed an older one; none = never. */
export type PolicyAckState = 'ok' | 'stale' | 'none';

export interface Policy {
  id: string;
  code: string;
  title: string;
  category: PolicyCategory;
  version: string;
  ackRequired: boolean;
  summary: string | null;
  docUrl: string | null;
  /** True when the PDF is stored in our DB, open via policiesApi.documentFile. */
  hasDocument: boolean;
  effectiveFrom: string | null;
  /** Set = retired: out of the library and tracker, not signable; HR can restore. */
  retiredAt: string | null;
  createdAt: string;
  updatedAt: string;
}

/** A policy + the caller's own acknowledgement state. */
export interface MyPolicy extends Policy {
  ack: {
    state: PolicyAckState;
    ackedVersion: string | null;
    ackedAt: string | null;
  };
}

export interface CreatePolicyInput {
  code: string;
  title: string;
  category: PolicyCategory;
  version: string;
  ackRequired: boolean;
  summary?: string;
  docUrl?: string;
  effectiveFrom?: string;
}

export interface UpdatePolicyInput {
  title?: string;
  category?: PolicyCategory;
  version?: string;
  ackRequired?: boolean;
  summary?: string | null;
  docUrl?: string | null;
  effectiveFrom?: string | null;
}

export interface PolicyAckResult {
  policyId: string;
  version: string;
  ackedAt: string;
}

/** HR grid: people × ack-required policies. */
export interface PolicyTracker {
  policies: Policy[];
  rows: Array<{
    employee: { id: string; name: string; employeeCode: string; department: string | null };
    cells: Array<{
      policyId: string;
      state: PolicyAckState;
      ackedVersion: string | null;
      ackedAt: string | null;
    }>;
  }>;
}
