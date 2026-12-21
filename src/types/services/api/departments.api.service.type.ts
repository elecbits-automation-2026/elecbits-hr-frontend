/** Wire types for the departments API (mirrors the backend Zod schemas field for field). */

/** Divisions and departments form a tree (department_relationship); a chapter sits outside it. */
export type UnitKind = 'division' | 'department' | 'chapter';

export interface Department {
  id: string;
  name: string;
  kind: UnitKind;
  parentId: string | null;
  createdAt: string;
  /** People assigned to this unit itself (not sub-units), leavers excluded. */
  memberCount: number;
}
