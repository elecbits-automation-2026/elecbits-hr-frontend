/** locations endpoints, relative to API_BASE_URL (`/api/v1`). */
export const LOCATIONS_ENDPOINTS = {
  locations: '/locations',
  byId: (id: string | number) => `/locations/${id}`,
} as const;
