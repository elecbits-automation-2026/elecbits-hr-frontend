import { useRef, useState, type ChangeEvent } from 'react';
import CheckboxField from '@components/Common/Form/CheckboxField.component';

import {
  DangerButton,
  DangerLinkButton,
  LinkButton,
  SubtleLinkButton,
  SuccessButton,
} from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import { useClaimActions } from '@hooks/Common/Reimbursements/mutation/useClaimActions.hook';
import type { ClaimInvalidate } from '@typeDefs/hooks/Common/Reimbursements/useClaimActions.hook.type';
import type { ReimbursementClaim } from '@typeDefs/services/api/reimbursements.api.service.type';
import { CATEGORY_LABELS, STATUS_LOOK, inr } from '@constants/Common/reimbursements.constants';
import { apiErrorMessage } from '@utils/apiError';

/** The status chip's text: paid claims say when (and how, for old ones). */
const statusText = (claim: ReimbursementClaim) => {
  if (claim.status === 'paid' && claim.paidOn) return `paid on ${claim.paidOn}`;
  if (claim.status === 'paid' && claim.paidInMonth) return `paid in ${claim.paidInMonth} payslip`;
  return STATUS_LOOK[claim.status].label;
};

/**
 * One claim. `mode` decides the buttons: the claimant can withdraw while it
 * waits; an approver approves or declines (decline needs a reason, and is
 * final). A claim without a receipt file can't be approved, the server
 * refuses it too. `onSelect` adds a tick box (the sheet's "Mark paid").
 */
const ClaimRow = ({
  claim,
  mode,
  showPerson = false,
  invalidate,
  selected,
  onSelect,
}: {
  claim: ReimbursementClaim;
  mode: 'mine' | 'approver' | 'view';
  showPerson?: boolean;
  invalidate: ClaimInvalidate;
  selected?: boolean;
  onSelect?: (on: boolean) => void;
}) => {
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState('');
  const {
    decideClaim,
    isDecidingClaim,
    decideClaimError,
    withdrawClaim,
    isWithdrawingClaim,
    withdrawClaimError,
    uploadReceipt,
    isUploadingReceipt,
    uploadReceiptError,
    openReceipt,
    openReceiptError,
  } = useClaimActions(claim.id, invalidate);
  const file = useRef<HTMLInputElement>(null);
  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) uploadReceipt(f);
    e.target.value = '';
  };
  const look = STATUS_LOOK[claim.status];
  const canAttach = mode === 'mine' && claim.status !== 'declined' && claim.status !== 'cancelled';
  const waiting = claim.status === 'pending_payroll' || claim.status === 'pending_admin';

  return (
    <li className='rounded-lg border border-slate-100 bg-white p-3'>
      <div className='flex flex-wrap items-baseline justify-between gap-2'>
        <span className='flex items-baseline gap-2 font-medium text-slate-800'>
          {onSelect && (
            <CheckboxField
              checked={!!selected}
              onChange={(e) => onSelect(e.target.checked)}
              aria-label={`Select ${claim.employee.name}'s claim`}
              className='self-center'
            />
          )}
          <span>
            {showPerson && (
              <span className='text-slate-500'>
                {claim.employee.name}
                {claim.department ? ` (${claim.department})` : ''} ·{' '}
              </span>
            )}
            {claim.description}
          </span>
        </span>
        <span className='flex items-center gap-2'>
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${look.cls}`}>
            {statusText(claim)}
          </span>
          <span className='font-semibold tabular-nums text-slate-800'>{inr(claim.amount)}</span>
        </span>
      </div>
      <p className='mt-0.5 text-xs text-slate-500'>
        {CATEGORY_LABELS[claim.category]} · spent {claim.spentOn}
        {claim.receiptNote ? ` · receipt: ${claim.receiptNote}` : ''}
        {claim.payrollDecidedByName ? ` · PR: ${claim.payrollDecidedByName}` : ''}
        {claim.adminDecidedByName ? ` · Admin: ${claim.adminDecidedByName}` : ''}
        {claim.paymentRef ? ` · ref ${claim.paymentRef}` : ''}
      </p>
      {(claim.receipt || canAttach || waiting) && (
        <div className='mt-1 flex flex-wrap items-center gap-2 text-xs'>
          <input
            aria-label='Upload receipt'
            ref={file}
            type='file'
            accept='application/pdf,image/jpeg,image/png'
            onChange={pick}
            className='hidden'
          />
          {claim.receipt ? (
            <LinkButton
              onClick={() => openReceipt()}
              className='whitespace-normal text-xs text-brand-700 hover:text-brand-700 hover:underline'
            >
              Receipt: {claim.receipt.fileName}
            </LinkButton>
          ) : waiting ? (
            <span className='rounded-full bg-amber-50 px-2 py-0.5 font-medium text-amber-700'>
              {mode === 'approver'
                ? 'Receipt missing, can’t be approved yet'
                : 'Receipt missing, upload it to get this approved'}
            </span>
          ) : (
            <span className='text-slate-500'>No receipt file</span>
          )}
          {canAttach && (
            <SubtleLinkButton
              disabled={isUploadingReceipt}
              onClick={() => file.current?.click()}
              className='text-xs'
            >
              {isUploadingReceipt ? 'Uploading…' : claim.receipt ? 'Replace' : 'Upload receipt'}
            </SubtleLinkButton>
          )}
        </div>
      )}
      {(uploadReceiptError || openReceiptError) && (
        <p className='mt-1 text-xs text-red-600'>
          {apiErrorMessage(uploadReceiptError ?? openReceiptError)}
        </p>
      )}
      {claim.declineReason && (
        <p className='mt-1 text-xs text-red-600'>Declined: {claim.declineReason}</p>
      )}
      {(decideClaimError || withdrawClaimError) && (
        <p className='mt-1 text-xs text-red-600'>
          {apiErrorMessage(decideClaimError ?? withdrawClaimError)}
        </p>
      )}
      {mode === 'mine' && waiting && (
        <SubtleLinkButton
          disabled={isWithdrawingClaim}
          onClick={() => withdrawClaim()}
          className='mt-2 text-xs hover:text-slate-500 hover:underline'
        >
          Withdraw
        </SubtleLinkButton>
      )}
      {mode === 'approver' && waiting && !declining && (
        <div className='mt-2 flex gap-3'>
          <SuccessButton
            size='sm'
            disabled={isDecidingClaim || !claim.receipt}
            title={claim.receipt ? undefined : 'Receipts are required, ask them to upload it'}
            onClick={() => decideClaim({ decision: 'approve' })}
          >
            Approve
          </SuccessButton>
          <DangerLinkButton
            onClick={() => setDeclining(true)}
            className='text-xs hover:text-red-600 hover:underline'
          >
            Decline
          </DangerLinkButton>
        </div>
      )}
      {mode === 'approver' && declining && (
        <div className='mt-2 flex flex-wrap items-center gap-2'>
          <InputField
            aria-label='Why? (they see this)'
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder='Why? (they see this)'
            className='min-w-[14rem] flex-1'
            inputClassName='px-2 py-1 text-xs focus:border-brand-500 focus:outline-none'
          />
          <DangerButton
            size='sm'
            disabled={reason.trim().length < 5}
            loading={isDecidingClaim}
            onClick={() => decideClaim({ decision: 'decline', reason: reason.trim() })}
          >
            Decline for good
          </DangerButton>
          <SubtleLinkButton
            onClick={() => setDeclining(false)}
            className='text-xs hover:text-slate-600'
          >
            Back
          </SubtleLinkButton>
        </div>
      )}
    </li>
  );
};

export default ClaimRow;
