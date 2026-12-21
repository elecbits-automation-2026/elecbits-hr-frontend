import type { Crumb } from '@typeDefs/hooks/Common/useBreadcrumbs.hook.type';

export interface BreadcrumbContextValue {
  /** A trail a page set for itself, replacing the one worked out from the URL. */
  override: Crumb[] | null;
  setOverride: (trail: Crumb[] | null) => void;
}
