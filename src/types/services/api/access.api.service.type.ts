/** Wire types for the access API (mirrors the backend Zod schemas field for field). */

import type { PermissionKey } from '@constants/Common/auth/permissions.generated';
import type { PortalType } from '@typeDefs/services/api/me.api.service.type';

/** One permission leaf in the access tree. */
export interface PermissionNode {
  id: string;
  type: 'permission';
  key: PermissionKey;
  resource: string;
  action: string;
  description: string | null;
  /** Keys this one needs, shown ticked and locked when it is ticked. */
  dependsOn: PermissionKey[];
}

/** A feature group: sub-groups first, then its permissions. */
export interface PermissionGroupNode {
  id: string;
  type: 'group';
  key: string;
  name: string;
  description: string | null;
  children: Array<PermissionGroupNode | PermissionNode>;
}

/** A role: built-in (`isSystem`, read-only) or one the Admin built. */
export interface Role {
  id: string;
  key: string;
  name: string;
  description: string | null;
  isSystem: boolean;
  groupIds: string[];
  permissionIds: string[];
  holderCount: number;
}

export interface RoleHolder {
  employeeId: string;
  name: string;
  email: string;
  employeeCode: string;
  status: string;
  grantedAt: string;
}

/** What is given: groups (roles or feature groups) and single permissions, by id. */
export interface AccessSelection {
  groupIds: string[];
  permissionIds: string[];
}

/** An employee's access: what was given, and every key it adds up to. */
export interface EmployeeAccess extends AccessSelection {
  employeeId: string;
  portalType: PortalType;
  effective: PermissionKey[];
}

/** What any colleague may see of another: work details only. */
export interface TeamPerson {
  id: string;
  name: string;
  employeeCode: string;
  email: string;
  designation: string | null;
  department: string | null;
  location: string | null;
}

export interface AuditEntry {
  id: string;
  actorUserId: string | null;
  /** Employee name, else the account email; null for system jobs. */
  actorName: string | null;
  action: string;
  subject: string;
  detail: string | null;
  createdAt: string;
}

/** One page of the audit log and how many entries match in total. */
export interface AuditPage {
  entries: AuditEntry[];
  total: number;
  page: number;
  pageSize: number;
}
