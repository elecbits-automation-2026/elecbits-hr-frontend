/** career endpoints, relative to API_BASE_URL (`/api/v1`). */
export const CAREER_ENDPOINTS = {
  mine: '/career/mine',
  request: '/career/request',
  team: '/career/team',
  tracks: '/career/tracks',
  tracksClose: (id: string | number) => `/career/tracks/${id}/close`,
  tracksNotes: (trackId: string | number) => `/career/tracks/${trackId}/notes`,
  peopleItem: (employeeId: string | number) => `/career/people/${employeeId}`,
} as const;
