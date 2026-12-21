import { useState } from 'react';

import { RowButton } from '@components/Common/Buttons/Buttons.component';
import { LoanSchedule } from '@components/Pr/LoansPanel.component';
import { useMyLoan } from '@hooks/Employee/Payslips/query/useMyLoan.hook';
import { useMyLoans } from '@hooks/Employee/Payslips/query/useMyLoans.hook';

const money = (n: number) => `₹${n.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

/** My payslips: own loans / advances, the EMI and what is left. */
const MyLoans = () => {
  const { loans } = useMyLoans();
  const [openId, setOpenId] = useState<string | null>(null);
  const { loan: detail } = useMyLoan(openId);
  const list = loans ?? [];
  if (list.length === 0) return null;
  return (
    <section className='space-y-2 rounded-xl border border-slate-200 bg-white p-5'>
      <h2 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>
        Loans and advances
      </h2>
      <ul className='space-y-2'>
        {list.map((l) => (
          <li key={l.id} className='rounded-lg border border-slate-100'>
            <RowButton
              onClick={() => setOpenId(openId === l.id ? null : l.id)}
              className='flex w-full flex-wrap items-center justify-start gap-3 whitespace-normal px-3 py-2 text-left text-sm'
            >
              <span className='font-medium text-slate-800'>
                {l.kind === 'advance' ? 'Salary advance' : 'Loan'} {money(l.principal)}
              </span>
              <span className='text-xs text-slate-500'>
                {l.interestRatePct}% · {l.months} mo from {l.startMonth}
                {l.status !== 'active'
                  ? ` · ${l.status === 'closed' ? 'closed' : 'recovered in F&F'}`
                  : ''}
              </span>
              <span className='ml-auto text-xs text-slate-600'>
                EMI {money(l.emi)} · left <b>{money(l.balance)}</b>
              </span>
            </RowButton>
            {openId === l.id && detail && (
              <div className='border-t border-slate-100 p-3'>
                <LoanSchedule loan={detail} />
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default MyLoans;
