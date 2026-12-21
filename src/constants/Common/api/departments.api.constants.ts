/** departments endpoints, relative to API_BASE_URL (`/api/v1`). */
export const DEPARTMENTS_ENDPOINTS = {
  departments: '/departments',
  byId: (id: string | number) => `/departments/${id}`,
} as const;
