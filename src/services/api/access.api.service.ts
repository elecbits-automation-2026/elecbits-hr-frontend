import type {
  AccessSelection,
  AuditPage,
  EmployeeAccess,
  PermissionGroupNode,
  Role,
  RoleHolder,
} from '@typeDefs/services/api/access.api.service.type';
import { ACCESS_ENDPOINTS } from '@constants/Admin/api/access.api.constants';
import { api } from '@utils/axiosInstance';
/** Roles & access and the audit log, the Admin surface (Owner / SuperAdmin only). */

/** The access tree: feature groups with their sub-groups and permissions. */
export const hierarchy = async (): Promise<PermissionGroupNode[]> =>
  (await api.get<{ groups: PermissionGroupNode[] }>(ACCESS_ENDPOINTS.hierarchy)).data.groups;

export const listRoles = async (): Promise<Role[]> =>
  (await api.get<Role[]>(ACCESS_ENDPOINTS.roles)).data;

export const createRole = async (
  input: AccessSelection & { name: string; description?: string | null },
): Promise<Role> => (await api.post<Role>(ACCESS_ENDPOINTS.roles, input)).data;

/** Name / description, or the full contents (both id lists together). */
export const updateRole = async (
  roleId: string,
  input: Partial<AccessSelection> & { name?: string; description?: string | null },
): Promise<Role> => (await api.patch<Role>(ACCESS_ENDPOINTS.rolesItem(roleId), input)).data;

export const deleteRole = async (roleId: string): Promise<void> => {
  await api.delete(ACCESS_ENDPOINTS.rolesItem(roleId));
};

export const listRoleHolders = async (roleId: string): Promise<RoleHolder[]> =>
  (await api.get<RoleHolder[]>(ACCESS_ENDPOINTS.rolesHolders(roleId))).data;

export const assignRole = async (roleId: string, employeeId: string): Promise<void> => {
  await api.post(ACCESS_ENDPOINTS.rolesHolders(roleId), { employeeId });
};

export const revokeRole = async (roleId: string, employeeId: string): Promise<void> => {
  await api.delete(ACCESS_ENDPOINTS.rolesHoldersItem(roleId, employeeId));
};

/** What one employee was given, and the keys it adds up to. */
export const employeeAccess = async (employeeId: string): Promise<EmployeeAccess> =>
  (await api.get<EmployeeAccess>(ACCESS_ENDPOINTS.access(employeeId))).data;

/** Replace an employee's roles, groups and single permissions (applies live). */
export const replaceEmployeeAccess = async (
  employeeId: string,
  selection: AccessSelection,
): Promise<EmployeeAccess> =>
  (await api.put<EmployeeAccess>(ACCESS_ENDPOINTS.access(employeeId), selection)).data;

export const listAuditLog = async (
  params: { q?: string; page?: number; pageSize?: number } = {},
): Promise<AuditPage> => (await api.get<AuditPage>(ACCESS_ENDPOINTS.auditLog, { params })).data;
