/** organizations endpoints, relative to API_BASE_URL (`/api/v1`). */
export const ORGANIZATIONS_ENDPOINTS = {
  employees: (organizationId: string | number) => `/organizations/${organizationId}/employees`,
  employeesItem: (organizationId: string | number, employeeId: string | number) =>
    `/organizations/${organizationId}/employees/${employeeId}`,
  tree: (organizationId: string | number) => `/organizations/${organizationId}/tree`,
} as const;
