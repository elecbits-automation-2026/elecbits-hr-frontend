/** access endpoints, relative to API_BASE_URL (`/api/v1`). */
export const ACCESS_ENDPOINTS = {
  hierarchy: '/permissions/hierarchy',
  roles: '/permissions/roles',
  rolesItem: (roleId: string | number) => `/permissions/roles/${roleId}`,
  rolesHolders: (roleId: string | number) => `/permissions/roles/${roleId}/holders`,
  rolesHoldersItem: (roleId: string | number, employeeId: string | number) =>
    `/permissions/roles/${roleId}/holders/${employeeId}`,
  access: (employeeId: string | number) => `/employees/${employeeId}/access`,
  auditLog: '/audit-log',
} as const;
