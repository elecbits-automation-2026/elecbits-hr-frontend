import type { ReactNode } from 'react';

export type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  confirmLabel: string;
  /** Label while the action runs, e.g. "Deleting…". */
  pendingLabel?: string;
  tone?: 'primary' | 'danger';
  pending?: boolean;
  /** Server refusal to show inside the dialog. */
  error?: ReactNode;
  onConfirm: () => void;
};

export type PagerProps = {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  /** e.g. "120 entries". */
  summary?: ReactNode;
};

export type FilterPopoverProps = {
  label: string;
  /** How many filters are set; shown on the trigger. */
  activeCount?: number;
  onClear?: () => void;
  children: ReactNode;
};
