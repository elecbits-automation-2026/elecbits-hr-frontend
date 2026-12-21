/** dailyKpi endpoints, relative to API_BASE_URL (`/api/v1`). */
export const DAILY_KPI_ENDPOINTS = {
  byId: (path: string | number) => `/daily-kpi/${path}`,
} as const;
