import type { RunActionsProps } from '@typeDefs/pages/Pr/Payroll/Payroll.page.type';
import {
  DangerButton,
  DangerOutlineButton,
  LinkButton,
  PrimaryButton,
  SecondaryButton,
  SuccessButton,
} from '@components/Common/Buttons/Buttons.component';
import { monthIsOver } from '@pages/Pr/Payroll/Payroll.data';

/**
 * The open run's buttons: a draft can be re-pulled, deleted (two-step) or finalized (asking
 * once when the month isn't over); a finalized run can be marked paid.
 */
const RunActions = ({
  run,
  editsSettling,
  settleTitle,
  confirmingDelete,
  onConfirmingDelete,
  confirmingEarly,
  onConfirmingEarly,
  isRegenerating,
  onRegenerate,
  isDeleting,
  onDelete,
  isFinalizing,
  onFinalize,
  isMarkingPaid,
  onMarkPaid,
}: RunActionsProps) => (
  <div className='flex gap-2'>
    {run.status === 'draft' && (
      <>
        <SecondaryButton
          loading={isRegenerating}
          disabled={editsSettling}
          onClick={onRegenerate}
          title={
            settleTitle ??
            'Rebuilds every payslip from salary + attendance, manual LOP/deduction edits are discarded'
          }
          className='px-3'
        >
          Re-pull from attendance
        </SecondaryButton>
        {confirmingDelete ? (
          <span className='flex items-center gap-2 text-sm whitespace-nowrap'>
            <span className='text-slate-500'>Delete this draft?</span>
            <DangerButton
              loading={isDeleting}
              disabled={editsSettling}
              onClick={onDelete}
              className='px-3'
            >
              Yes
            </DangerButton>
            <LinkButton
              onClick={() => onConfirmingDelete(false)}
              className='text-slate-500 hover:text-slate-600'
            >
              Keep it
            </LinkButton>
          </span>
        ) : (
          <DangerOutlineButton
            disabled={isDeleting || editsSettling}
            onClick={() => onConfirmingDelete(true)}
            title={settleTitle}
            className='border-red-200 px-3 text-red-600'
          >
            Delete draft
          </DangerOutlineButton>
        )}
        {confirmingEarly ? (
          <span className='flex flex-wrap items-center gap-2 text-sm text-amber-800'>
            {run.month} isn&apos;t over yet, finalize anyway?
            <PrimaryButton
              disabled={isFinalizing}
              onClick={() => onFinalize(true)}
              className='bg-amber-700 px-3 py-1.5 hover:bg-amber-700'
            >
              Yes, finalize early
            </PrimaryButton>
            <LinkButton
              onClick={() => onConfirmingEarly(false)}
              className='text-slate-600 hover:text-slate-800'
            >
              Wait
            </LinkButton>
          </span>
        ) : (
          <PrimaryButton
            loading={isFinalizing}
            disabled={editsSettling}
            onClick={() => (monthIsOver(run.month) ? onFinalize() : onConfirmingEarly(true))}
            title={settleTitle}
          >
            Finalize &amp; publish
          </PrimaryButton>
        )}
      </>
    )}
    {run.status === 'finalized' && (
      <SuccessButton disabled={isMarkingPaid} onClick={onMarkPaid}>
        Mark paid
      </SuccessButton>
    )}
  </div>
);

export default RunActions;
