/** probation endpoints, relative to API_BASE_URL (`/api/v1`). */
export const PROBATION_ENDPOINTS = {
  probation: '/probation',
  mine: '/probation/mine',
  recommend: (id: string | number) => `/probation/${id}/recommend`,
  decide: (id: string | number) => `/probation/${id}/decide`,
  letter: (id: string | number) => `/probation/${id}/letter`,
} as const;
