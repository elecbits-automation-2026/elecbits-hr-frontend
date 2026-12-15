import type {
  AccessSelection,
  AuditPage,
  EmployeeAccess,
  PermissionGroupNode,
  Role,
  RoleHolder,
} from '@app-types/api.types';
import { api } from '@utils/axiosInstance';

/** Roles & access and the audit log — the Admin surface (Owner / SuperAdmin only). */
export const accessApi = {
  /** The access tree: feature groups with their sub-groups and permissions. */
  hierarchy: async (): Promise<PermissionGroupNode[]> =>
    (await api.get<{ groups: PermissionGroupNode[] }>('/permissions/hierarchy')).data.groups,

  listRoles: async (): Promise<Role[]> => (await api.get<Role[]>('/permissions/roles')).data,
  createRole: async (
    input: AccessSelection & { name: string; description?: string | null },
  ): Promise<Role> => (await api.post<Role>('/permissions/roles', input)).data,
  /** Name / description, or the full contents (both id lists together). */
  updateRole: async (
    roleId: string,
    input: Partial<AccessSelection> & { name?: string; description?: string | null },
  ): Promise<Role> => (await api.patch<Role>(`/permissions/roles/${roleId}`, input)).data,
  deleteRole: async (roleId: string): Promise<void> => {
    await api.delete(`/permissions/roles/${roleId}`);
  },
  listRoleHolders: async (roleId: string): Promise<RoleHolder[]> =>
    (await api.get<RoleHolder[]>(`/permissions/roles/${roleId}/holders`)).data,
  assignRole: async (roleId: string, employeeId: string): Promise<void> => {
    await api.post(`/permissions/roles/${roleId}/holders`, { employeeId });
  },
  revokeRole: async (roleId: string, employeeId: string): Promise<void> => {
    await api.delete(`/permissions/roles/${roleId}/holders/${employeeId}`);
  },

  /** What one employee was given, and the keys it adds up to. */
  employeeAccess: async (employeeId: string): Promise<EmployeeAccess> =>
    (await api.get<EmployeeAccess>(`/employees/${employeeId}/access`)).data,
  /** Replace an employee's roles, groups and single permissions (applies live). */
  replaceEmployeeAccess: async (
    employeeId: string,
    selection: AccessSelection,
  ): Promise<EmployeeAccess> =>
    (await api.put<EmployeeAccess>(`/employees/${employeeId}/access`, selection)).data,

  listAuditLog: async (
    params: { q?: string; page?: number; pageSize?: number } = {},
  ): Promise<AuditPage> => (await api.get<AuditPage>('/audit-log', { params })).data,
};
