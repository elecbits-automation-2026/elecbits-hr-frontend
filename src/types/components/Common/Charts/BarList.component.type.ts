export interface BarListRow {
  key: string;
  label: string;
  value: number;
  /** Extra line in the tooltip (e.g. "32% of the roster"). */
  hint?: string;
}
