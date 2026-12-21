import type { PermissionGroupNode, Role } from '@typeDefs/services/api/access.api.service.type';

export type RoleCardProps = {
  role: Role;
  tree: PermissionGroupNode[];
  onEdit: (role: Role) => void;
  onDuplicate: (role: Role) => void;
};
