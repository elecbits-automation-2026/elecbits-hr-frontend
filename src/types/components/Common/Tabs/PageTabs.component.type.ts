export interface PageTab<K extends string> {
  key: K;
  label: string;
  /** Things waiting on the viewer in that tab; shown as a pill when > 0. */
  count?: number;
}
