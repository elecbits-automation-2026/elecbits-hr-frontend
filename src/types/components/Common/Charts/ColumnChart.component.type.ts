export interface ColumnSeries {
  key: string;
  label: string;
}

export interface ColumnPoint {
  key: string;
  /** Axis label (e.g. "Aug"). */
  label: string;
  /** Tooltip heading (e.g. "August 2026"). */
  title: string;
  /** One value per series, in series order. */
  values: number[];
  /** Extra tooltip line (e.g. "so far, month not over"). */
  note?: string;
}
