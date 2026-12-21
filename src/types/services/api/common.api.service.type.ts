/** Wire types for the common API (mirrors the backend Zod schemas field for field). */

/** A person link resolved for display (RM, approvers). */
export type PersonRef = { id: string; name: string; employeeCode: string } | null;

/** Sanitized name list for pickers, names unlock no records. */
export interface DirectoryEntry {
  id: string;
  name: string;
  employeeCode: string;
  designation: string | null;
}

export interface NamedRef {
  id: string;
  name: string;
}

export type Ref = { id: string; name: string };
