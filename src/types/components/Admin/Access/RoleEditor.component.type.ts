import type { PermissionGroupNode, Role } from '@typeDefs/services/api/access.api.service.type';

export type RoleEditorProps = {
  tree: PermissionGroupNode[];
  /** Set when editing; unset when creating (optionally from `copyOf`). */
  role?: Role;
  copyOf?: Role;
  onClose: () => void;
};
