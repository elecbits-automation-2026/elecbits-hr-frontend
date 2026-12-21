import type {
  PayrollRun,
  Payslip,
  UpdatePayslipInput,
} from '@typeDefs/services/api/payroll.api.service.type';

/**
 * The PR payroll console: generate a draft run for a month, review/edit the
 * payslips (LOP days + deduction amounts), finalize to publish, mark paid.
 * Finalized numbers are immutable snapshots.
 */
export type PayrollTab = 'runs' | 'compensation' | 'tds' | 'reimbursements' | 'loans' | 'statutory';

export interface EditableCellProps {
  value: number;
  onCommit: (v: number) => void;
  /** Reports an uncommitted draft so the page can hold Finalize/Re-pull (M12). */
  onDirtyChange?: (dirty: boolean) => void;
  disabled: boolean;
}

export interface RunsTableProps {
  runs: PayrollRun[] | undefined;
  isLoading: boolean;
  error: unknown;
  selectedRunId: string | null;
  onToggle: (runId: string) => void;
}

export interface RunActionsProps {
  run: PayrollRun;
  /** A cell edit is unsaved or its PATCH in flight: run-level actions wait. */
  editsSettling: boolean;
  settleTitle: string | undefined;
  confirmingDelete: boolean;
  onConfirmingDelete: (v: boolean) => void;
  confirmingEarly: boolean;
  onConfirmingEarly: (v: boolean) => void;
  isRegenerating: boolean;
  onRegenerate: () => void;
  isDeleting: boolean;
  onDelete: () => void;
  isFinalizing: boolean;
  onFinalize: (early?: boolean) => void;
  isMarkingPaid: boolean;
  onMarkPaid: () => void;
}

export interface PayslipRowProps {
  slip: Payslip;
  runId: string;
  isDraft: boolean;
  onDirtyChange: (dirty: boolean) => void;
  onPatch: (slip: Payslip, input: UpdatePayslipInput) => void;
  onPdfError: (message: string | null) => void;
  onCorrect: (slip: Payslip) => void;
}

export type PayslipTableProps = Omit<PayslipRowProps, 'slip'> & { slips: Payslip[] };
