import type { ButtonHTMLAttributes } from 'react';

export type BrandButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** Shows the busy label and disables the button (a mutation's `isPending`). */
  loading?: boolean;
  /** Label while `loading`, e.g. "Saving…". Defaults to the normal label. */
  loadingLabel?: string;
  size?: 'sm' | 'md';
};

/** A button with only an icon or a symbol: the label is for screen readers. */
export type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label'> & {
  'aria-label': string;
};

/** One tab in a hand-built tab bar. Prefer `PageTabs` for a whole bar. */
export type TabButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  active: boolean;
  size?: 'sm' | 'md';
};

/** A whole list row or card that opens something. Layout comes from `className`. */
export type RowButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;
