/** performance endpoints, relative to API_BASE_URL (`/api/v1`). */
export const PERFORMANCE_ENDPOINTS = {
  mine: '/goals/mine',
  team: '/goals/team',
  teamItem: (employeeId: string | number) => `/goals/team/${employeeId}`,
  goals: '/goals',
  byId: (id: string | number) => `/goals/${id}`,
  progress: (id: string | number) => `/goals/${id}/progress`,
  mine2: '/work-updates/mine',
  team2: '/work-updates/team',
  teamItem2: (employeeId: string | number) => `/work-updates/team/${employeeId}`,
  workUpdates: '/work-updates',
  late: '/work-updates/late',
  lateDecision: (id: string | number) => `/work-updates/${id}/late-decision`,
} as const;
