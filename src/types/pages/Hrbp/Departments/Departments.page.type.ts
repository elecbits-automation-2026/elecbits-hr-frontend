import type { Department } from '@typeDefs/services/api/departments.api.service.type';

export type Tab = 'tree' | 'chapters';

export type Open =
  { kind: 'unit'; unit: Department | null } | { kind: 'members'; unit: Department };

export interface UnitNode {
  unit: Department;
  children: UnitNode[];
  /** Assigned members here and in every sub-unit. */
  total: number;
}
