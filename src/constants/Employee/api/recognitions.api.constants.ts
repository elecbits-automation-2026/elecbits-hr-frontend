/** recognitions endpoints, relative to API_BASE_URL (`/api/v1`). */
export const RECOGNITIONS_ENDPOINTS = {
  board: '/recognitions/board',
  mine: '/recognitions/mine',
  sent: '/recognitions/sent',
  pending: '/recognitions/pending',
  catalog: '/recognitions/catalog',
  directory: '/recognitions/directory',
  recognitions: '/recognitions',
  decide: (id: string | number) => `/recognitions/${id}/decide`,
} as const;
