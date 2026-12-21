/** leaves endpoints, relative to API_BASE_URL (`/api/v1`). */
export const LEAVES_ENDPOINTS = {
  certificate: (id: string | number) => `/leaves/${id}/certificate`,
  mine: '/leaves/mine',
  balances: '/leaves/balances',
  approvalRoute: '/leaves/approval-route',
  dayCount: '/leaves/day-count',
  leaves: '/leaves',
  cancel: (id: string | number) => `/leaves/${id}/cancel`,
  team: '/leaves/team',
  teamBalances: (employeeId: string | number) => `/leaves/team/${employeeId}/balances`,
  decision: (id: string | number) => `/leaves/${id}/decision`,
} as const;
