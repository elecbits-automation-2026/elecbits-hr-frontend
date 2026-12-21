/** policies endpoints, relative to API_BASE_URL (`/api/v1`). */
export const POLICIES_ENDPOINTS = {
  manage: '/policies/manage',
  retire: (id: string | number) => `/policies/${id}/retire`,
  restore: (id: string | number) => `/policies/${id}/restore`,
  mine: '/policies/mine',
  ack: (id: string | number) => `/policies/${id}/ack`,
  tracker: '/policies/tracker',
  policies: '/policies',
  byId: (id: string | number) => `/policies/${id}`,
  document: (id: string | number) => `/policies/${id}/document`,
  documentFilenamePart2: (id: string | number, part2: string | number) =>
    `/policies/${id}/document?filename=${part2}`,
} as const;
