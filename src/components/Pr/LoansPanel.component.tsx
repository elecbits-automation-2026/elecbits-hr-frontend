import { useState } from 'react';

import type { Loan, LoanDetail } from '@typeDefs/services/api/payroll.api.service.type';
import { usePayrollLoan } from '@hooks/Pr/Payroll/query/usePayrollLoan.hook';
import { usePayrollLoans } from '@hooks/Pr/Payroll/query/usePayrollLoans.hook';
import { useTdsEstimates } from '@hooks/Pr/Payroll/query/useTdsEstimates.hook';
import { useCreateLoan } from '@hooks/Pr/Payroll/mutation/useCreateLoan.hook';
import { useUpdateLoan } from '@hooks/Pr/Payroll/mutation/useUpdateLoan.hook';
import { useCloseLoan } from '@hooks/Pr/Payroll/mutation/useCloseLoan.hook';
import { PrimaryButton, RowButton } from '@components/Common/Buttons/Buttons.component';
import CheckboxField from '@components/Common/Form/CheckboxField.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import { apiErrorMessage } from '@utils/apiError';

const money = (n: number) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const nextMonth = () => {
  const d = new Date();
  d.setMonth(d.getMonth() + 1, 1);
  return d.toLocaleDateString('en-CA').slice(0, 7);
};

const STATUS: Record<Loan['status'], { label: string; cls: string }> = {
  active: { label: 'active', cls: 'bg-blue-50 text-blue-700' },
  closed: { label: 'closed', cls: 'bg-slate-100 text-slate-500' },
  recovered_at_exit: { label: 'recovered in F&F', cls: 'bg-violet-50 text-violet-700' },
};

/** Repayments so far and the schedule ahead for one loan. */
export const LoanSchedule = ({ loan }: { loan: LoanDetail }) => (
  <div className='grid gap-4 text-xs sm:grid-cols-2'>
    <div>
      <p className='mb-1 font-semibold uppercase tracking-wide text-slate-500'>Paid</p>
      {loan.repayments.length === 0 ? (
        <p className='text-slate-500'>Nothing yet.</p>
      ) : (
        <div className='overflow-x-auto'>
          <table className='w-full'>
            <tbody>
              {loan.repayments.map((r, i) => (
                <tr key={i} className='border-b border-slate-100'>
                  <td className='py-1'>{r.month ?? r.at.slice(0, 10)}</td>
                  <td className='py-1 text-slate-500'>
                    {r.kind === 'fnf' ? 'F&F' : r.kind === 'outside' ? 'closed early' : 'EMI'}
                  </td>
                  <td className='py-1 text-right tabular-nums'>{money(r.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
    <div>
      <p className='mb-1 font-semibold uppercase tracking-wide text-slate-500'>Ahead</p>
      {loan.schedule.length === 0 ? (
        <p className='text-slate-500'>Nothing left.</p>
      ) : (
        <div className='overflow-x-auto'>
          <table className='w-full'>
            <thead className='text-slate-500'>
              <tr>
                <th className='py-1 text-left font-medium'>Month</th>
                <th className='py-1 text-right font-medium'>EMI</th>
                <th className='py-1 text-right font-medium'>Interest</th>
                <th className='py-1 text-right font-medium'>Balance after</th>
              </tr>
            </thead>
            <tbody>
              {loan.schedule.map((s) => (
                <tr key={s.month} className='border-b border-slate-100'>
                  <td className='py-1'>{s.month}</td>
                  <td className='py-1 text-right tabular-nums'>{money(s.amount)}</td>
                  <td className='py-1 text-right tabular-nums text-slate-500'>
                    {money(s.interest)}
                  </td>
                  <td className='py-1 text-right tabular-nums'>{money(s.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  </div>
);

/** One loan opened in the register: schedule, re-price, close early. */
const LoanRow = ({ loan, open, onToggle }: { loan: Loan; open: boolean; onToggle: () => void }) => {
  const { loanDetail, loanDetailError } = usePayrollLoan(loan.id, open);
  const [rate, setRate] = useState(String(loan.interestRatePct));
  const [monthsLeft, setMonthsLeft] = useState('');
  const [closeNote, setCloseNote] = useState('');
  const { updateLoan, isUpdatingLoan, updateLoanError } = useUpdateLoan(loan.id, {
    onSuccess: () => setMonthsLeft(''),
  });
  const { closeLoan, isClosingLoan, closeLoanError } = useCloseLoan(loan.id);
  const look = STATUS[loan.status];
  return (
    <li className='rounded-lg border border-slate-200 bg-white'>
      <RowButton
        onClick={onToggle}
        className='flex w-full flex-wrap items-center justify-start gap-3 whitespace-normal px-4 py-3 text-left text-sm'
      >
        <span className='font-medium text-slate-800'>{loan.employee.name}</span>
        <span className='text-xs text-slate-500'>{loan.employee.employeeCode}</span>
        <span className='text-xs text-slate-500'>
          {loan.kind === 'advance' ? 'Advance' : 'Loan'} {money(loan.principal)} ·{' '}
          {loan.interestRatePct}% · {loan.months} mo from {loan.startMonth}
        </span>
        <span className={`rounded-full px-2 py-0.5 text-xs ${look.cls}`}>{look.label}</span>
        <span className='ml-auto text-xs text-slate-600'>
          EMI {money(loan.emi)} · balance <b>{money(loan.balance)}</b>
        </span>
      </RowButton>
      {open && (
        <div className='space-y-3 border-t border-slate-100 p-4'>
          {loan.note && <p className='text-xs text-slate-500'>Note: {loan.note}</p>}
          {loanDetail && <LoanSchedule loan={loanDetail} />}
          {loan.status === 'active' && (
            <div className='flex flex-wrap items-end gap-3 text-xs text-slate-600'>
              <InputField
                label='Interest % / yr'
                type='number'
                min={0}
                max={50}
                step={0.25}
                value={rate}
                onChange={(e) => setRate(e.target.value)}
                inputClassName='px-2 py-1.5 w-24'
              />
              <InputField
                label='Months left (optional)'
                type='number'
                min={1}
                max={120}
                value={monthsLeft}
                onChange={(e) => setMonthsLeft(e.target.value)}
                inputClassName='px-2 py-1.5 w-28'
              />
              <PrimaryButton
                size='sm'
                loading={isUpdatingLoan}
                onClick={() =>
                  updateLoan({
                    interestRatePct: Number(rate),
                    ...(monthsLeft ? { monthsLeft: Number(monthsLeft) } : {}),
                  })
                }
                className='py-1.5'
              >
                Re-work the EMI
              </PrimaryButton>
              <InputField
                label='Close early (paid outside payroll)'
                value={closeNote}
                onChange={(e) => setCloseNote(e.target.value)}
                placeholder='e.g. paid by bank transfer on 12 Nov'
                className='min-w-[14rem] flex-1'
                inputClassName='px-2 py-1.5'
              />
              <PrimaryButton
                disabled={closeNote.trim().length < 3 || isClosingLoan}
                onClick={() => closeLoan(closeNote.trim())}
                className='bg-slate-700 px-3 py-1.5 text-xs hover:bg-slate-600 disabled:opacity-40'
              >
                Close loan
              </PrimaryButton>
            </div>
          )}
          {(loanDetailError || updateLoanError || closeLoanError) && (
            <p className='text-xs text-red-600'>
              {apiErrorMessage(loanDetailError ?? updateLoanError ?? closeLoanError)}
            </p>
          )}
        </div>
      )}
    </li>
  );
};

/**
 * The loan / advance register. Payroll records each one (no application);
 * the EMI comes off every payslip from the start month, and whatever is left
 * is recovered in the full & final.
 */
const LoansPanel = () => {
  const { loans, isLoadingLoans, loansError } = usePayrollLoans();
  const { tdsEstimates: people } = useTdsEstimates();
  const [openId, setOpenId] = useState<string | null>(null);
  const [showClosed, setShowClosed] = useState(false);
  const [form, setForm] = useState({
    employeeId: '',
    kind: 'loan' as Loan['kind'],
    principal: '',
    interestRatePct: '0',
    months: '12',
    startMonth: nextMonth(),
    note: '',
  });
  const set = (k: keyof typeof form, v: string) => setForm({ ...form, [k]: v });
  const { createLoan, isCreatingLoan, createLoanError } = useCreateLoan({
    onSuccess: (loan) => {
      setForm({ ...form, employeeId: '', principal: '', note: '' });
      setOpenId(loan.id);
    },
  });
  const record = () =>
    createLoan({
      employeeId: form.employeeId,
      kind: form.kind,
      principal: Number(form.principal),
      interestRatePct: Number(form.interestRatePct) || 0,
      months: form.kind === 'advance' ? 1 : Number(form.months),
      startMonth: form.startMonth,
      ...(form.note.trim() ? { note: form.note.trim() } : {}),
    });
  const list = (loans ?? []).filter((l) => showClosed || l.status === 'active');
  const ready =
    !!form.employeeId &&
    Number(form.principal) > 0 &&
    /^\d{4}-\d{2}$/.test(form.startMonth) &&
    (form.kind === 'advance' || Number(form.months) >= 1);

  return (
    <div className='space-y-4'>
      <div className='rounded-xl border border-slate-200 bg-white p-5'>
        <h2 className='text-sm font-semibold text-slate-700'>Record a loan or advance</h2>
        <p className='mt-1 text-xs text-slate-500'>
          Confirmed full-time employees only. An advance is recovered in one month. Interest is per
          loan (0% = equal instalments).
        </p>
        <div className='mt-3 grid gap-3 text-xs text-slate-600 sm:grid-cols-3 lg:grid-cols-6'>
          <SelectField
            label='Employee'
            value={form.employeeId}
            onChange={(e) => set('employeeId', e.target.value)}
            className='sm:col-span-2'
            selectClassName='px-2 py-1.5'
          >
            <option value=''>Pick someone on payroll…</option>
            {(people ?? []).map((p) => (
              <option key={p.employee.id} value={p.employee.id}>
                {p.employee.name} ({p.employee.employeeCode})
              </option>
            ))}
          </SelectField>
          <SelectField
            label='Kind'
            value={form.kind}
            onChange={(e) => set('kind', e.target.value)}
            selectClassName='px-2 py-1.5'
          >
            <option value='loan'>Loan</option>
            <option value='advance'>Salary advance</option>
          </SelectField>
          <InputField
            label='Amount (₹)'
            type='number'
            min={0}
            value={form.principal}
            onChange={(e) => set('principal', e.target.value)}
            inputClassName='px-2 py-1.5'
          />
          <InputField
            label='Interest % / yr'
            type='number'
            min={0}
            max={50}
            step={0.25}
            value={form.interestRatePct}
            onChange={(e) => set('interestRatePct', e.target.value)}
            inputClassName='px-2 py-1.5'
          />
          <InputField
            label='Months'
            type='number'
            min={1}
            max={120}
            disabled={form.kind === 'advance'}
            value={form.kind === 'advance' ? '1' : form.months}
            onChange={(e) => set('months', e.target.value)}
            inputClassName='px-2 py-1.5 disabled:bg-slate-50'
          />
          <InputField
            label='First EMI month'
            type='month'
            value={form.startMonth}
            onChange={(e) => set('startMonth', e.target.value)}
            inputClassName='px-2 py-1.5'
          />
          <InputField
            label='Note (optional)'
            value={form.note}
            onChange={(e) => set('note', e.target.value)}
            className='sm:col-span-2 lg:col-span-4'
            inputClassName='px-2 py-1.5'
          />
          <div className='flex items-end'>
            <PrimaryButton
              disabled={!ready}
              loading={isCreatingLoan}
              onClick={record}
              className='w-full px-3'
            >
              Record
            </PrimaryButton>
          </div>
        </div>
        {createLoanError && (
          <p className='mt-2 text-xs text-red-600'>{apiErrorMessage(createLoanError)}</p>
        )}
      </div>

      <div className='space-y-2'>
        <div className='flex items-center justify-between'>
          <h2 className='text-sm font-semibold text-slate-700'>Register</h2>
          <CheckboxField
            checked={showClosed}
            onChange={(e) => setShowClosed(e.target.checked)}
            className='items-center gap-1'
            label={<span className='text-xs text-slate-500'>Show closed</span>}
          />
        </div>
        {loansError && <p className='text-sm text-red-600'>{apiErrorMessage(loansError)}</p>}
        {list.length === 0 && !isLoadingLoans && (
          <p className='text-sm text-slate-500'>No {showClosed ? '' : 'active '}loans.</p>
        )}
        <ul className='space-y-2'>
          {list.map((l) => (
            <LoanRow
              key={l.id}
              loan={l}
              open={openId === l.id}
              onToggle={() => setOpenId(openId === l.id ? null : l.id)}
            />
          ))}
        </ul>
      </div>
    </div>
  );
};

export default LoansPanel;
