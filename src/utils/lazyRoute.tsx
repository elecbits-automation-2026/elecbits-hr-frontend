import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

/**
 * One chunk per screen: route elements are loaded with a dynamic import so the
 * sign-in screen never pays for the HR consoles. The wait is covered by the
 * Suspense inside RouteScreen.
 */
// Pages are any component; the route passes whatever props it needs (a param bridge does).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const lazyRoute = <T extends ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
): LazyExoticComponent<T> => lazy(factory);
