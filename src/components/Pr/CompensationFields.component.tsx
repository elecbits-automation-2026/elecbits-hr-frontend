import type {
  CompensationFieldDef,
  CompensationFieldsProps,
} from '@typeDefs/components/Pr/CompensationPanel.component.type';
import InputField from '@components/Common/Form/InputField.component';
import { BANK_FIELDS, COMPENSATION_FIELDS } from '@components/Pr/CompensationPanel.data';

/** The typed-in entries of a salary record, then its bank details (when visible). */
const CompensationFields = ({ form, set, bankHidden }: CompensationFieldsProps) => {
  const field = (f: CompensationFieldDef) => (
    <InputField
      key={f.key}
      label={f.title ? <span title={f.title}>{f.label}</span> : f.label}
      value={form[f.key]}
      onChange={(e) => set(f.key, e.target.value)}
      placeholder={f.placeholder}
      inputMode={f.inputMode}
      maxLength={f.maxLength}
    />
  );
  return (
    <>
      <div className='grid grid-cols-2 gap-3 sm:grid-cols-3'>{COMPENSATION_FIELDS.map(field)}</div>
      <div>
        <p className='mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500'>
          Bank details
        </p>
        {bankHidden ? (
          <p className='rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-500'>
            Hidden, bank details need the separate bank-details access (pr.payroll.bank_details).
          </p>
        ) : (
          <div className='grid grid-cols-2 gap-3 sm:grid-cols-3'>{BANK_FIELDS.map(field)}</div>
        )}
      </div>
    </>
  );
};

export default CompensationFields;
