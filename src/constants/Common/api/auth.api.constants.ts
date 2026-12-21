/** auth endpoints, relative to API_BASE_URL (`/api/v1`). */
export const AUTH_ENDPOINTS = {
  login: '/auth/login',
  claim: '/auth/claim',
  logout: '/auth/logout',
  refresh: '/auth/refresh',
} as const;
