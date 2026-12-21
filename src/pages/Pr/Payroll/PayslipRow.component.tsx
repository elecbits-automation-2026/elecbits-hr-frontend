import type { PayslipRowProps } from '@typeDefs/pages/Pr/Payroll/Payroll.page.type';
import * as payrollApi from '@services/api/payroll.api.service';
import { LinkButton } from '@components/Common/Buttons/Buttons.component';
import EditableCell from '@pages/Pr/Payroll/EditableCell.component';
import { money } from '@pages/Pr/Payroll/Payroll.data';
import { apiErrorMessage } from '@utils/apiError';
import { saveFile } from '@utils/download';

/** One payslip of the open run. */
const PayslipRow = ({
  slip: s,
  runId,
  isDraft,
  onDirtyChange: cellDirty,
  onPatch: patch,
  onPdfError: setPdfError,
  onCorrect: setCorrecting,
}: PayslipRowProps) => (
  <tr className='border-b border-slate-100'>
    <td className='py-2 pr-3'>
      {s.employee.name}
      <span className='ml-1 font-mono text-xs text-slate-500'>{s.employee.employeeCode}</span>
      {s.exitId && (
        <div className='mt-1 space-y-0.5 text-xs'>
          <span className='rounded-full bg-violet-50 px-2 py-0.5 text-violet-700'>
            Full &amp; final
          </span>
          <p className='text-slate-500'>
            {[
              `EL ${s.encashedElDays}d on Basic`,
              `gratuity ${money(s.gratuity)} (${s.gratuityYears}y)`,
              s.noticePay > 0 ? `notice in lieu +${money(s.noticePay)}` : '',
              s.noticeRecovery > 0 ? `notice short −${money(s.noticeRecovery)}` : '',
              s.sickLopDeduction > 0
                ? `${s.sickLopDays} sick days without a certificate −${money(s.sickLopDeduction)}`
                : '',
              s.fnfRecovery > 0 ? `recoveries −${money(s.fnfRecovery)}` : '',
              s.loanEmi > 0 ? `loan balance −${money(s.loanEmi)}` : '',
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
      )}
      {!s.exitId && s.loanEmi > 0 && (
        <p className='mt-0.5 text-xs text-slate-500'>Loan / advance EMI −{money(s.loanEmi)}</p>
      )}
      {(s.basicPercent !== 50 || s.hraPercent !== 25) && (
        <p className='mt-0.5 text-xs text-slate-500'>
          Basic {s.basicPercent}% · HRA {s.hraPercent}%
        </p>
      )}
    </td>
    <td className='py-2 pr-3 text-right'>{money(s.monthlyGross)}</td>
    <td className='py-2 pr-3 text-right'>{s.workingDays}</td>
    <td className='py-2 pr-3 text-right text-xs text-slate-500'>
      {s.lopOverridden
        ? 'manual'
        : s.autoSlDays > 0
          ? `EL ${s.autoElDays} · SL ${s.autoSlDays}`
          : s.autoElDays}
    </td>
    <td className='py-2 pr-3 text-right'>
      <EditableCell
        value={s.lopDays}
        disabled={!isDraft}
        onDirtyChange={cellDirty}
        onCommit={(v) => patch(s, { lopDays: v })}
      />
    </td>
    <td className='py-2 pr-3 text-right text-red-600'>{money(s.lopAmount)}</td>
    <td className='py-2 pr-3 text-right text-slate-500'>{money(s.pf)}</td>
    <td className='py-2 pr-3 text-right text-slate-500'>{money(s.pfEmployer)}</td>
    <td className='py-2 pr-3 text-right text-slate-500'>{money(s.esicEmployee)}</td>
    <td className='py-2 pr-3 text-right text-slate-500'>{money(s.esicEmployer)}</td>
    <td className='py-2 pr-3 text-right text-slate-500'>{money(s.professionalTax)}</td>
    <td className='py-2 pr-3 text-right'>
      <EditableCell
        value={s.tds}
        disabled={!isDraft}
        onDirtyChange={cellDirty}
        onCommit={(v) => patch(s, { tds: v })}
      />
    </td>
    <td className='py-2 pr-3 text-right'>
      <EditableCell
        value={s.otherDeduction}
        disabled={!isDraft}
        onDirtyChange={cellDirty}
        onCommit={(v) => patch(s, { otherDeduction: v })}
      />
    </td>
    <td className='py-2 pr-3 text-right'>
      <EditableCell
        value={s.healthInsurance}
        disabled={!isDraft}
        onDirtyChange={cellDirty}
        onCommit={(v) => patch(s, { healthInsurance: v })}
      />
    </td>
    <td className='py-2 pr-3 text-right'>
      <EditableCell
        value={s.cnpsEmployer}
        disabled={!isDraft}
        onDirtyChange={cellDirty}
        onCommit={(v) => patch(s, { cnpsEmployer: v })}
      />
    </td>
    <td
      className='py-2 pr-3 text-right text-slate-600'
      title={s.reimbursementClaims
        .map((c) => `${c.spentOn} · ${c.description}: ${money(c.amount)}`)
        .join('\n')}
    >
      {s.reimbursement > 0 ? money(s.reimbursement) : '-'}
    </td>
    <td className='py-2 pr-3 text-right'>
      <EditableCell
        value={s.performanceBonus}
        disabled={!isDraft}
        onDirtyChange={cellDirty}
        onCommit={(v) => patch(s, { performanceBonus: v })}
      />
    </td>
    <td className='py-2 pr-3 text-right text-slate-600'>
      {s.recognitionBonus > 0 ? money(s.recognitionBonus) : '-'}
    </td>
    <td className='py-2 pr-3 text-right'>
      <EditableCell
        value={s.otherBonus}
        disabled={!isDraft}
        onDirtyChange={cellDirty}
        onCommit={(v) => patch(s, { otherBonus: v })}
      />
    </td>
    <td className='py-2 pr-3 text-right'>
      <EditableCell
        value={s.leaveEncashment}
        // F&F slips work encashment out from the EL balance.
        disabled={!isDraft || !!s.exitId}
        onDirtyChange={cellDirty}
        onCommit={(v) => patch(s, { leaveEncashment: v })}
      />
    </td>
    <td className='py-2 pr-3 text-right'>
      <EditableCell
        value={s.advance}
        disabled={!isDraft}
        onDirtyChange={cellDirty}
        onCommit={(v) => patch(s, { advance: v })}
      />
    </td>
    <td
      className={`py-2 pr-3 text-right ${s.correction < 0 ? 'text-red-600' : 'text-slate-600'}`}
      title={s.corrections.map((c) => `${c.sourceMonth}: ${c.reason}`).join('\n')}
    >
      {s.correction !== 0 ? money(s.correction) : '-'}
    </td>
    <td className='py-2 pr-3 text-right'>{money(s.netPay)}</td>
    <td className='py-2 text-right font-semibold'>{money(s.finalPay)}</td>
    <td className='py-2 pl-3 text-right'>
      <span className='inline-flex gap-3 whitespace-nowrap'>
        <LinkButton
          onClick={() => {
            setPdfError(null);
            payrollApi
              .runPayslipPdf(runId, s.id)
              .then(saveFile)
              .catch((e: unknown) => setPdfError(apiErrorMessage(e)));
          }}
          title={isDraft ? 'Draft PDF, watermarked' : 'Download the payslip PDF'}
          className='text-xs text-slate-500 hover:text-slate-500 hover:underline'
        >
          PDF
        </LinkButton>
        {!isDraft && (
          <LinkButton onClick={() => setCorrecting(s)} className='text-xs hover:underline'>
            Correct
          </LinkButton>
        )}
      </span>
      {s.correctedBy.some((c) => c.status !== 'cancelled') && (
        <span className='block text-xs text-slate-500'>corrected</span>
      )}
    </td>
  </tr>
);

export default PayslipRow;
