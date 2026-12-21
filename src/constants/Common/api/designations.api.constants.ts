/** designations endpoints, relative to API_BASE_URL (`/api/v1`). */
export const DESIGNATIONS_ENDPOINTS = {
  designations: '/designations',
  byId: (id: string | number) => `/designations/${id}`,
} as const;
