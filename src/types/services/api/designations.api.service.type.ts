/** Wire types for the designations API (mirrors the backend Zod schemas field for field). */

/** A job title from the HR-managed list (designation:*). */
export interface Designation {
  id: string;
  name: string;
  /** Active employees who hold it. */
  people: number;
  createdAt: string;
  updatedAt: string;
}
