import type { CreateReimbursementInput } from '@typeDefs/services/api/reimbursements.api.service.type';

/** A new claim plus the receipt file that goes up right after it. */
export interface CreateClaimVars {
  input: CreateReimbursementInput;
  receipt: File;
}
