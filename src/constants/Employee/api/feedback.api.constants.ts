/** feedback endpoints, relative to API_BASE_URL (`/api/v1`). */
export const FEEDBACK_ENDPOINTS = {
  feedback: '/feedback',
  mine: '/feedback/mine',
  aboutItem: (employeeId: string | number) => `/feedback/about/${employeeId}`,
} as const;
