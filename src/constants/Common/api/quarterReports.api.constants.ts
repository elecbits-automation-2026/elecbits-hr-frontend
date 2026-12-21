/** quarterReports endpoints, relative to API_BASE_URL (`/api/v1`). */
export const QUARTER_REPORTS_ENDPOINTS = {
  cycles: '/quarter-reports/cycles',
  cyclesClose: (name: string | number) => `/quarter-reports/cycles/${name}/close`,
  cyclesItem: (name: string | number) => `/quarter-reports/cycles/${name}`,
  peopleItem: (employeeId: string | number) => `/quarter-reports/people/${employeeId}`,
  mine: '/quarter-reports/mine',
  score: (id: string | number) => `/quarter-reports/${id}/score`,
} as const;
