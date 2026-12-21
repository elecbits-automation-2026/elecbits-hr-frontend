import type { Employee } from '@typeDefs/services/api/employees.api.service.type';

export interface TreeNode {
  person: Employee;
  children: TreeNode[];
  /** Everyone under this person, at every depth, not just direct reports. */
  below: number;
}

export interface OrgModel {
  roots: TreeNode[];
  /**
   * One tree per reporting loop, drawn from a loop member so the people in it
   * can be seen (and marked) on the chart instead of only named in the banner.
   */
  loopRoots: TreeNode[];
  /** Person id -> the names around their loop, in reporting order. */
  loopOf: Map<string, string[]>;
  headcount: number;
  managers: number;
  depth: number;
  avgSpan: number;
  noManager: Employee[];
  dangling: Employee[]; // reports_to points at nobody on the roster
  looped: Employee[]; // unreachable from any root, reporting cycle members
}
