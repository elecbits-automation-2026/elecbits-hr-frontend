import type { ReactNode } from 'react';

export type ChipProps = {
  children: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  /** Shows a remove button (✕) when set. */
  onRemove?: () => void;
};

export type IconName =
  | 'check'
  | 'close'
  | 'chevron-down'
  | 'chevron-right'
  | 'chevron-left'
  | 'search'
  | 'filter'
  | 'plus';

export type IconProps = { name: IconName; className?: string; label?: string };
