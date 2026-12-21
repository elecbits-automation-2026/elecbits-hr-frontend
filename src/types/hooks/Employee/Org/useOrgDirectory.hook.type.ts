/** One page of the directory: the trimmed search, a department filter ('' = all) and the page. */
export interface OrgDirectoryFilter {
  search: string;
  departmentId: string;
  page: number;
}
