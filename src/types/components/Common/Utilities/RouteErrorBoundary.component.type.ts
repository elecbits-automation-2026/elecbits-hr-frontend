import type { ReactNode } from 'react';

/**
 * Error boundary for the route tree: a render crash in one screen becomes a
 * readable message instead of a blank page. Class component by necessity,
 * boundaries are the one React feature with no hook equivalent.
 */
export interface Props {
  children: ReactNode;
}

export interface State {
  error: Error | null;
}
