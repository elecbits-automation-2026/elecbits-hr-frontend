import type { CreateLeaveRequestInput } from '@typeDefs/services/api/leaves.api.service.type';

/** What `useRaiseLeave` sends: the request, plus the certificate picked for a sick leave. */
export type RaiseLeaveVars = {
  input: CreateLeaveRequestInput;
  certificate: File | null;
};
