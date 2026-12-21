/** One step of a breadcrumb trail. The last step is the current page and has no link. */
export interface Crumb {
  label: string;
  to?: string;
}
