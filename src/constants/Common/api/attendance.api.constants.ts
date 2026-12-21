/** attendance endpoints, relative to API_BASE_URL (`/api/v1`). */
export const ATTENDANCE_ENDPOINTS = {
  checkIn: '/attendance/check-in',
  checkOut: '/attendance/check-out',
  me: '/attendance/me',
  team: '/attendance/team',
  org: '/attendance/org',
  hrMark: '/attendance/hr-mark',
  export: '/attendance/export',
  holidays: '/attendance/holidays',
  holidaysItem: (id: string | number) => `/attendance/holidays/${id}`,
  wfh: '/attendance/wfh',
  wfhMine: '/attendance/wfh/mine',
  wfhTeam: '/attendance/wfh/team',
  wfhQueue: '/attendance/wfh/queue',
  wfhDecision: (id: string | number) => `/attendance/wfh/${id}/decision`,
  wfhCancel: (id: string | number) => `/attendance/wfh/${id}/cancel`,
} as const;
