/** pip endpoints, relative to API_BASE_URL (`/api/v1`). */
export const PIP_ENDPOINTS = {
  pips: '/pips',
  canStartItem: (employeeId: string | number) => `/pips/can-start/${employeeId}`,
  outcome: (id: string | number) => `/pips/${id}/outcome`,
  cancel: (id: string | number) => `/pips/${id}/cancel`,
} as const;
