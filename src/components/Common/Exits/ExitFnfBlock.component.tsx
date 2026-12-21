import { useState } from 'react';

import type { ExitFnfBlockProps } from '@typeDefs/components/Common/Exits/ExitCard.component.type';
import { PrimaryButton, SubtleLinkButton } from '@components/Common/Buttons/Buttons.component';
import { EXIT_BUTTON_CLASS, EXIT_INPUT_CLASS } from '@components/Common/Exits/ExitCard.data';
import InputField from '@components/Common/Form/InputField.component';
import { rupees } from '@constants/Common/exits.constants';
import { useAddExitRecovery } from '@hooks/Common/Exits/mutation/useAddExitRecovery.hook';
import { useRemoveExitRecovery } from '@hooks/Common/Exits/mutation/useRemoveExitRecovery.hook';
import { apiErrorMessage } from '@utils/apiError';

/** Payroll: the F&F as it stands, and the recovery lines they type. */
const ExitFnfBlock = ({ exit, onChanged }: ExitFnfBlockProps) => {
  const f = exit.fnf!;
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const { addRecovery, isAddingRecovery, addRecoveryError } = useAddExitRecovery(exit.id, {
    onSuccess: () => {
      setLabel('');
      setAmount('');
      setNote('');
      onChanged();
    },
  });
  const { removeRecovery, removeRecoveryError } = useRemoveExitRecovery(exit.id, {
    onSuccess: onChanged,
  });
  if (!f.hasSalary) {
    return <p className='text-sm text-amber-700'>No CTC on record, the F&F can't be worked out.</p>;
  }
  const rows: Array<[string, number]> = [
    [`Leave encashment, ${f.encashedElDays} EL days on Basic`, f.leaveEncashment],
    [`Gratuity, ${f.gratuityYears} year(s)`, f.gratuity],
    ['Notice pay in lieu', f.noticePay],
    ['Notice shortfall recovered (Basic)', -f.noticeRecovery],
    [`Sick days without a certificate, ${f.sickLopDays}`, -f.sickLopDeduction],
    ['Recoveries', -f.fnfRecovery],
    ['Loan / advance balance', -f.loanBalance],
  ];
  return (
    <div className='space-y-3'>
      <div className='overflow-x-auto'>
        <table className='w-full text-sm'>
          <tbody>
            {rows.map(([l, v]) => (
              <tr key={l} className='border-b border-slate-100'>
                <td className='py-1.5 text-slate-600'>{l}</td>
                <td
                  className={`py-1.5 text-right tabular-nums ${v < 0 ? 'text-red-700' : 'text-slate-800'}`}
                >
                  {v === 0 ? '-' : v < 0 ? `−${rupees(-v)}` : rupees(v)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className='text-xs text-slate-500'>
        Plus salary up to the last day and awards, paid in the next monthly payroll run once HR, the
        manager and OPS have cleared. Reimbursements are paid separately, from the reimbursement
        sheet.
      </p>
      {exit.unpaidClaims && exit.unpaidClaims.count > 0 && (
        <p className='rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800'>
          {exit.unpaidClaims.count} reimbursement claim{exit.unpaidClaims.count === 1 ? '' : 's'} (
          {rupees(exit.unpaidClaims.total)}) not paid yet, PR pays them from Payroll →
          Reimbursements.
        </p>
      )}
      {f.recoveries.length > 0 && (
        <ul className='space-y-1 text-sm'>
          {f.recoveries.map((r) => (
            <li key={r.id} className='flex items-center gap-2'>
              <span className='text-slate-700'>{r.label}</span>
              {r.note && <span className='text-xs text-slate-500'>{r.note}</span>}
              <span className='ml-auto tabular-nums text-red-700'>{rupees(r.amount)}</span>
              {exit.can.recoveries && (
                <SubtleLinkButton
                  onClick={() => removeRecovery(r.id)}
                  className='text-xs hover:text-red-700'
                >
                  Remove
                </SubtleLinkButton>
              )}
            </li>
          ))}
        </ul>
      )}
      {exit.can.recoveries && (
        <div className='grid gap-2 rounded-lg bg-slate-50 p-3 sm:grid-cols-[1fr_8rem]'>
          <InputField
            aria-label='Recovery (e.g. advance balance, unreturned charger)'
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder='Recovery (e.g. advance balance, unreturned charger)'
            inputClassName={EXIT_INPUT_CLASS}
          />
          <InputField
            aria-label='Recovery amount (₹)'
            type='number'
            min={1}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder='₹'
            inputClassName={EXIT_INPUT_CLASS}
          />
          <InputField
            aria-label='Note (optional)'
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder='Note (optional)'
            className='sm:col-span-2'
            inputClassName={EXIT_INPUT_CLASS}
          />
          {(addRecoveryError || removeRecoveryError) && (
            <p className='text-sm text-red-600 sm:col-span-2'>
              {apiErrorMessage(addRecoveryError ?? removeRecoveryError)}
            </p>
          )}
          <div className='flex justify-end sm:col-span-2'>
            <PrimaryButton
              loading={isAddingRecovery}
              disabled={label.trim().length < 2 || !(Number(amount) > 0)}
              onClick={() =>
                addRecovery({
                  label: label.trim(),
                  amount: Number(amount),
                  note: note.trim() || undefined,
                })
              }
              className={EXIT_BUTTON_CLASS}
            >
              Add recovery
            </PrimaryButton>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExitFnfBlock;
