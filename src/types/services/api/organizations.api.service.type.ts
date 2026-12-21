/** Wire types for the organizations API (mirrors the backend Zod schemas field for field). */

/** What any colleague may see of another. */
export interface DirectoryEmployee {
  id: string;
  name: string;
  employeeCode: string;
  email: string;
  designation: string | null;
  department: string | null;
  location: string | null;
}

export interface DirectoryPage {
  employees: DirectoryEmployee[];
  total: number;
  page: number;
  pageSize: number;
}

export interface DirectoryPersonLink {
  id: string;
  name: string;
  designation: string | null;
}

export interface DirectoryEmployeeDetail extends DirectoryEmployee {
  organization: { id: string; name: string };
  dateOfJoining: string | null;
  reportingManager: DirectoryPersonLink | null;
  directReports: DirectoryPersonLink[];
}

export type OrganizationTreeView = 'department' | 'organization';

/** `managerId` always names another person in the same list; null marks a top. */
export interface OrganizationTreePerson extends DirectoryEmployee {
  managerId: string | null;
}

export interface OrganizationTree {
  view: OrganizationTreeView;
  department: { id: string; name: string } | null;
  people: OrganizationTreePerson[];
}
