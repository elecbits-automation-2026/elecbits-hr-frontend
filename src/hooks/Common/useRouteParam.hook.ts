import { useParams } from 'react-router-dom';

/**
 * One path param, read only by the route bridges in `src/routes/*.routes.tsx`. Screens get
 * the value as a prop instead, so they never read the router and can be mounted anywhere.
 */
export const useRouteParam = (name: string): string | undefined => useParams()[name] || undefined;
