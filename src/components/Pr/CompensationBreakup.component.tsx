import type { CompensationBreakupProps } from '@typeDefs/components/Pr/CompensationPanel.component.type';
import { RowButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import { BreakdownTable } from '@components/Pr/AnnexurePanel.component';
import { apiErrorMessage } from '@utils/apiError';

/** The live annexure under the compensation form: what month one pays for the CTC typed in. */
const CompensationBreakup = ({
  ptStates,
  ptState,
  onPtState,
  healthIns,
  onHealthIns,
  ctcNum,
  breakup,
  breakupError,
  tdsAmount,
  onUseTds,
}: CompensationBreakupProps) => (
  <div className='border-t border-slate-100 pt-4'>
    <div className='flex flex-wrap items-center justify-between gap-3'>
      <p className='text-xs font-semibold uppercase tracking-wide text-slate-500'>
        Live breakup, what month one pays
      </p>
      <div className='flex items-center gap-3 text-xs text-slate-500'>
        <span className='flex items-center gap-1.5'>
          <span aria-hidden='true'>PT state</span>
          <SelectField
            aria-label='PT state'
            value={ptState}
            onChange={(e) => onPtState(e.target.value)}
            className='space-y-0'
            selectClassName='w-auto px-1.5 py-0.5 text-xs'
          >
            {ptStates.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
            <option value=''>None</option>
          </SelectField>
        </span>
        <span className='flex items-center gap-1.5'>
          <span aria-hidden='true'>Health ins./mo</span>
          <InputField
            aria-label='Health ins./mo'
            type='number'
            min={0}
            value={healthIns}
            onChange={(e) => onHealthIns(e.target.value)}
            className='space-y-0'
            inputClassName='w-20 px-2 py-1 text-right text-xs'
          />
        </span>
      </div>
    </div>
    {(!ctcNum || ctcNum <= 0) && (
      <p className='mt-2 text-sm text-slate-500'>
        Type an annual CTC above and the breakup appears here, saving the CTC is what puts them on
        payroll.
      </p>
    )}
    {!!breakupError && <p className='mt-2 text-sm text-red-600'>{apiErrorMessage(breakupError)}</p>}
    {breakup && ctcNum > 0 && (
      <div className='mt-3 space-y-3'>
        <BreakdownTable data={breakup} />
        {Number(tdsAmount || 0) !== breakup.tdsPerMonth && (
          <RowButton
            onClick={() => onUseTds(String(breakup.tdsPerMonth))}
            className='rounded-md border border-brand-200 bg-brand-50 px-3 py-1.5 text-xs font-medium text-brand-700 hover:bg-brand-100'
            title='Copies the full-year projection into the TDS/month field above, saved with the record'
          >
            Use estimated TDS, ₹
            {breakup.tdsPerMonth.toLocaleString('en-IN', {
              maximumFractionDigits: 2,
            })}
            /month
          </RowButton>
        )}
      </div>
    )}
  </div>
);

export default CompensationBreakup;
