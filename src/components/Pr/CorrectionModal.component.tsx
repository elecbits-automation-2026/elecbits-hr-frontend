import { useState } from 'react';

import type { Payslip } from '@typeDefs/services/api/payroll.api.service.type';
import { useAddPayslipCorrection } from '@hooks/Pr/Payroll/mutation/useAddPayslipCorrection.hook';
import {
  PrimaryButton,
  RowButton,
  SecondaryButton,
} from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import { apiErrorMessage } from '@utils/apiError';
import ModalShell from '@components/Common/Utilities/ModalShell.component';

/**
 * Correct a PUBLISHED payslip. The slip itself never changes: the amount
 * rides as its own line on the employee's next payslip.
 */
const CorrectionModal = ({
  slip,
  month,
  onClose,
}: {
  slip: Payslip;
  month: string;
  onClose: () => void;
}) => {
  const [direction, setDirection] = useState<'pay' | 'recover'>('pay');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const value = Number(amount);
  const valid = Number.isFinite(value) && value > 0 && reason.trim().length >= 10;

  const { addCorrection, isAddingCorrection, addCorrectionError } = useAddPayslipCorrection(
    slip.id,
    { onSuccess: onClose },
  );
  const save = () =>
    addCorrection({ amount: direction === 'pay' ? value : -value, reason: reason.trim() });

  return (
    <ModalShell onClose={onClose}>
      <div className='w-full max-w-md rounded-xl bg-white p-6 shadow-lg'>
        <h2 className='text-lg font-semibold text-slate-800'>
          Correct {slip.employee.name}&rsquo;s {month} payslip
        </h2>
        <p className='mt-1 text-xs text-slate-500'>
          The {month} payslip stays exactly as published. This amount is added as its own line on
          their next payslip, and they are notified. Adjust TDS on that draft if the correction is
          taxable.
        </p>
        <div className='mt-4 flex gap-2'>
          {(
            [
              ['pay', 'Pay them more'],
              ['recover', 'Recover an overpayment'],
            ] as const
          ).map(([k, label]) => (
            <RowButton
              key={k}
              aria-pressed={direction === k}
              onClick={() => setDirection(k)}
              className={`flex-1 rounded-md border px-3 py-2 text-sm ${
                direction === k
                  ? 'border-brand-500 bg-brand-50 font-medium text-brand-700'
                  : 'border-slate-300 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {label}
            </RowButton>
          ))}
        </div>
        <InputField
          label={`Amount (${slip.currency})`}
          type='number'
          min={0}
          step={0.01}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className='mt-3'
        />
        <TextareaField
          label='Reason (the employee sees this)'
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
          maxLength={500}
          placeholder='e.g. October night-shift allowance was missed'
          className='mt-3'
        />
        {addCorrectionError && (
          <p className='mt-2 text-sm text-red-600'>{apiErrorMessage(addCorrectionError)}</p>
        )}
        <div className='mt-4 flex justify-end gap-2'>
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton
            disabled={!valid}
            loading={isAddingCorrection}
            loadingLabel='Saving…'
            onClick={save}
          >
            Record correction
          </PrimaryButton>
        </div>
      </div>
    </ModalShell>
  );
};

export default CorrectionModal;
