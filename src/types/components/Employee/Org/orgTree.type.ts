import type { OrganizationTreePerson } from '@typeDefs/services/api/organizations.api.service.type';

export interface TreeNode {
  person: OrganizationTreePerson;
  children: TreeNode[];
}

export interface OrgModel {
  roots: TreeNode[];
  /** Person id -> the ids above them in this tree, nearest first. */
  ancestors: Map<string, string[]>;
}

export interface PlacedPerson {
  node: TreeNode;
  parentId: string | null;
  x: number;
  y: number;
}
