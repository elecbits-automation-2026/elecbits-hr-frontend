/** employees endpoints, relative to API_BASE_URL (`/api/v1`). */
export const EMPLOYEES_ENDPOINTS = {
  employees: '/employees',
  import: '/employees/import',
  incomplete: '/employees/incomplete',
  nextCode: '/employees/next-code',
  invite: '/employees/invite',
  byId: (id: string | number) => `/employees/${id}`,
  claimLink: (id: string | number) => `/employees/${id}/claim-link`,
  salary: (id: string | number) => `/employees/${id}/salary`,
} as const;
