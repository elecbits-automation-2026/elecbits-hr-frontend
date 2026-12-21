import type { PayslipTableProps } from '@typeDefs/pages/Pr/Payroll/Payroll.page.type';
import PayslipRow from '@pages/Pr/Payroll/PayslipRow.component';
import PayslipTotals from '@pages/Pr/Payroll/PayslipTotals.component';

/** The open run's payslips: one row per person, editable on a draft, with the totals row. */
const PayslipTable = ({ slips, ...row }: PayslipTableProps) => (
  <div className='overflow-x-auto'>
    <table className='w-full text-left text-sm'>
      <thead>
        <tr className='border-b border-slate-200 text-xs text-slate-500'>
          <th className='py-2 pr-3 font-medium'>Employee</th>
          <th className='py-2 pr-3 text-right font-medium'>Gross</th>
          <th className='py-2 pr-3 text-right font-medium'>Work days</th>
          <th
            className='py-2 pr-3 text-right font-medium'
            title='Unmarked absence auto-covered from the EARNED leave balance only'
          >
            Auto EL
          </th>
          <th className='py-2 pr-3 text-right font-medium'>LOP days</th>
          <th className='py-2 pr-3 text-right font-medium'>LOP amt</th>
          <th
            className='py-2 pr-3 text-right font-medium'
            title='Computed: 12% of basic at the blended wage caps, employee side'
          >
            PF (EE)
          </th>
          <th
            className='py-2 pr-3 text-right font-medium'
            title='Computed: employer side, also inside CTC'
          >
            PF (ER)
          </th>
          <th
            className='py-2 pr-3 text-right font-medium'
            title='Computed: 0.75% of ESIC wages, for people covered this contribution period'
          >
            ESIC (EE)
          </th>
          <th
            className='py-2 pr-3 text-right font-medium'
            title='Computed: 3.25% of ESIC wages, employer side, inside CTC like employer PF'
          >
            ESIC (ER)
          </th>
          <th
            className='py-2 pr-3 text-right font-medium'
            title='Computed from the professional-tax state slabs (February can differ)'
          >
            PT
          </th>
          <th className='py-2 pr-3 text-right font-medium'>TDS</th>
          <th
            className='py-2 pr-3 text-right font-medium'
            title='Loan EMI / recovery / other deductions'
          >
            Loan/Other
          </th>
          <th className='py-2 pr-3 text-right font-medium'>Health ins</th>
          <th className='py-2 pr-3 text-right font-medium'>CNPS</th>
          <th
            className='py-2 pr-3 text-right font-medium'
            title='Claims paid on payslips before Nov 2026, read-only; claims are now paid from the Reimbursements tab'
          >
            Reimb
          </th>
          <th className='py-2 pr-3 text-right font-medium'>Perf bonus</th>
          <th
            className='py-2 pr-3 text-right font-medium'
            title='R&R awards approved last month, read-only'
          >
            R&amp;R
          </th>
          <th
            className='py-2 pr-3 text-right font-medium'
            title='Referral / joining / relocation / variable / stipend'
          >
            Other +
          </th>
          <th className='py-2 pr-3 text-right font-medium'>Encash</th>
          <th className='py-2 pr-3 text-right font-medium'>Advance</th>
          <th
            className='py-2 pr-3 text-right font-medium'
            title='Corrections to earlier published payslips, carried by this one, read-only'
          >
            Correction
          </th>
          <th className='py-2 pr-3 text-right font-medium'>Net</th>
          <th className='py-2 text-right font-medium'>Final pay</th>
          <th className='py-2 pl-3 font-medium'></th>
        </tr>
      </thead>
      <tbody>
        {slips.map((s) => (
          <PayslipRow key={s.id} slip={s} {...row} />
        ))}
      </tbody>
      {slips.length > 0 && <PayslipTotals slips={slips} />}
    </table>
  </div>
);

export default PayslipTable;
