import type { ReactNode } from 'react';

/** aria-describedby for the hint or error a field renders under its control. */
export const describedBy = (id: string, error?: ReactNode, hint?: ReactNode) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;
