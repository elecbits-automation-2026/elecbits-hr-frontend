import type { PolicyCategory } from '@typeDefs/services/api/policies.api.service.type';

export interface Draft {
  code: string;
  title: string;
  category: PolicyCategory;
  version: string;
  ackRequired: boolean;
  summary: string;
  docUrl: string;
  /** YYYY-MM-DD, or '' when not set. */
  effectiveFrom: string;
}
