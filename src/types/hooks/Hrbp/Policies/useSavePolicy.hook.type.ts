import type { Policy } from '@typeDefs/services/api/policies.api.service.type';
import type { Draft } from '@typeDefs/pages/Hrbp/Policies/Policies.page.type';

/** The form as typed, the policy being edited (null = new) and an optional PDF to store. */
export type SavePolicyInput = {
  existing: Policy | null;
  draft: Draft;
  file: File | null;
};
