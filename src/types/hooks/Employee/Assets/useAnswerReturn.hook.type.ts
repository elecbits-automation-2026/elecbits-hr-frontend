/** The lent item (loan) or gate pass a "Is it back?" answer is about. */
export type ReturnTarget = { kind: 'loan' | 'pass'; id: string };

/** "It's back", or "still out" with the new date and why. */
export type ReturnAnswer =
  { what: 'back' } | { what: 'extend'; input: { returnOn: string; reason: string } };
