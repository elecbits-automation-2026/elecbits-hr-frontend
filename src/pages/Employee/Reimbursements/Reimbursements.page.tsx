import { useState, type FormEvent } from 'react';

import type { ReimbursementClaim } from '@typeDefs/services/api/reimbursements.api.service.type';
import ClaimRow from '@components/Common/Reimbursements/ClaimRow.component';
import { CATEGORY_LABELS } from '@constants/Common/reimbursements.constants';
import { apiErrorMessage } from '@utils/apiError';
import { queryKeys } from '@constants/Common/queryKeys.constants';
import { PrimaryButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import { ListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { useCreateClaim } from '@hooks/Employee/Reimbursements/mutation/useCreateClaim.hook';
import { useMyReimbursements } from '@hooks/Employee/Reimbursements/query/useMyReimbursements.hook';

const CATEGORY_OPTIONS = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({
  value,
  label,
}));

const today = () => new Date().toLocaleDateString('en-CA');

/** What the server accepts for a receipt (reimbursements.service RECEIPT_TYPES). */
const RECEIPT_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const RECEIPT_MAX_BYTES = 10 * 1024 * 1024;

/**
 * Own reimbursement claims: raise one and follow it through PR and Admin to
 * paid (by bank transfer, not on the payslip). No bells, the status is here.
 */
const ReimbursementsPage = () => {
  const [spentOn, setSpentOn] = useState(today());
  const [category, setCategory] = useState<ReimbursementClaim['category']>('travel');
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [receiptNote, setReceiptNote] = useState('');
  // The receipt file is mandatory (user decision 2026-10-22): it goes up right
  // after the claim is created; approvals are refused without it.
  const [receipt, setReceipt] = useState<File | null>(null);
  const [fileKey, setFileKey] = useState(0);

  const { claims, isLoadingClaims, claimsError } = useMyReimbursements();

  const { createClaim, isCreatingClaim, createClaimError } = useCreateClaim(() => {
    setDescription('');
    setAmount('');
    setReceiptNote('');
    setReceipt(null);
    setFileKey((k) => k + 1);
  });
  const fileProblem =
    receipt === null
      ? null
      : !RECEIPT_TYPES.includes(receipt.type)
        ? 'Receipts must be a PDF, JPG or PNG'
        : receipt.size > RECEIPT_MAX_BYTES
          ? 'Receipts must be 10 MB or smaller'
          : null;
  const valid =
    description.trim().length >= 5 &&
    Number(amount) > 0 &&
    spentOn <= today() &&
    receipt !== null &&
    fileProblem === null;

  return (
    <div className='w-full max-w-3xl space-y-4'>
      <h1 className='text-2xl font-semibold text-slate-800'>Expense claims</h1>

      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          if (valid)
            createClaim({
              input: {
                spentOn,
                category,
                description: description.trim(),
                amount: Number(amount),
                ...(receiptNote.trim() ? { receiptNote: receiptNote.trim() } : {}),
              },
              receipt: receipt!,
            });
        }}
        className='space-y-3 rounded-xl border border-slate-200 bg-white p-5'
      >
        <h2 className='text-sm font-semibold text-slate-700'>New claim</h2>
        <div className='grid gap-3 sm:grid-cols-3'>
          <InputField
            label='Spent on'
            type='date'
            max={today()}
            value={spentOn}
            onChange={(e) => setSpentOn(e.target.value)}
          />
          <SelectField
            label='Category'
            value={category}
            onChange={(e) => setCategory(e.target.value as ReimbursementClaim['category'])}
            options={CATEGORY_OPTIONS}
          />
          <InputField
            label='Amount (₹)'
            type='number'
            min={0}
            step={0.01}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
        <InputField
          label='What was it for?'
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={500}
          placeholder='e.g. Cab to the Peenya vendor visit'
        />
        <label className='block text-xs text-slate-500'>
          Receipt file (required, PDF, JPG or PNG, up to 10 MB)
          <input
            key={fileKey}
            type='file'
            accept={RECEIPT_TYPES.join(',')}
            onChange={(e) => setReceipt(e.target.files?.[0] ?? null)}
            className='mt-1 block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm file:text-slate-700 hover:file:bg-slate-200'
          />
        </label>
        {fileProblem && <p className='text-sm text-red-600'>{fileProblem}</p>}
        <InputField
          label='Note about the receipt'
          optional
          value={receiptNote}
          onChange={(e) => setReceiptNote(e.target.value)}
          maxLength={300}
          placeholder='e.g. original handed to finance on 3 Oct'
        />
        {createClaimError && (
          <p className='text-sm text-red-600'>{apiErrorMessage(createClaimError)}</p>
        )}
        <div className='flex items-center justify-between gap-3'>
          <p className='text-xs text-slate-500'>
            PR approves first, then Admin, usually once a month. Approved claims are paid to your
            bank account separately, not with your payslip.
          </p>
          <PrimaryButton
            type='submit'
            disabled={!valid}
            loading={isCreatingClaim}
            loadingLabel='Sending…'
          >
            Submit claim
          </PrimaryButton>
        </div>
      </form>

      <div className='rounded-xl border border-slate-200 bg-white p-5'>
        <h2 className='text-sm font-semibold text-slate-700'>My claims</h2>
        {isLoadingClaims && (
          <div className='mt-2'>
            <ListSkeleton rows={3} label='Loading your claims' />
          </div>
        )}
        {claimsError && <p className='mt-2 text-sm text-red-600'>{apiErrorMessage(claimsError)}</p>}
        {claims?.length === 0 && <p className='mt-2 text-sm text-slate-500'>No claims yet.</p>}
        <ul className='mt-3 space-y-2'>
          {(claims ?? []).map((c) => (
            <ClaimRow
              key={c.id}
              claim={c}
              mode='mine'
              invalidate={[queryKeys.myReimbursements()]}
            />
          ))}
        </ul>
      </div>
    </div>
  );
};

export default ReimbursementsPage;
