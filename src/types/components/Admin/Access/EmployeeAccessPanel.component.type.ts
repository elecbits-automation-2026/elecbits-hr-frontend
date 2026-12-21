import type { PermissionGroupNode, Role } from '@typeDefs/services/api/access.api.service.type';

export type EmployeeAccessPanelProps = { tree: PermissionGroupNode[]; roles: Role[] };
