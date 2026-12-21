import type { Payslip } from '@typeDefs/services/api/payroll.api.service.type';
import { TOTAL_COLUMNS, money } from '@pages/Pr/Payroll/Payroll.data';

/** Totals row under a run's payslip table, each money column summed. */
const PayslipTotals = ({ slips }: { slips: Payslip[] }) => (
  <tfoot>
    <tr className='border-t-2 border-slate-300 bg-slate-50 font-semibold text-slate-800 tabular-nums'>
      <td className='py-2 pr-3'>
        Total, {slips.length} payslip{slips.length === 1 ? '' : 's'}
      </td>
      {TOTAL_COLUMNS.map((key, i) => (
        <td key={key ?? `blank-${i}`} className='py-2 pr-3 text-right whitespace-nowrap'>
          {key ? money(slips.reduce((n, s) => n + Number(s[key] ?? 0), 0)) : ''}
        </td>
      ))}
      <td className='py-2 pl-3'></td>
    </tr>
  </tfoot>
);

export default PayslipTotals;
