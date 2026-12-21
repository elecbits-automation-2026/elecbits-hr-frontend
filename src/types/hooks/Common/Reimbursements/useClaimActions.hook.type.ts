import type { QueryKey } from '@tanstack/react-query';

/** The query keys a claim row refreshes after a change. */
export type ClaimInvalidate = readonly QueryKey[];

export type DecideClaimVars = { decision: 'approve' | 'decline'; reason?: string };
