import type { AssetDetail, AssetOptions } from '@typeDefs/services/api/ops.api.service.type';
import { inputClass, opsToday } from '@constants/Common/ops.constants';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';

/** The person + zone + due-date fields shared by issue and transfer. */
const HandOverFields = ({
  options,
  a,
  v,
  set,
}: {
  options: AssetOptions;
  a: AssetDetail;
  v: { employeeId: string; zoneId: string; dueOn: string };
  set: (k: 'employeeId' | 'zoneId' | 'dueOn', val: string) => void;
}) => (
  <>
    <SelectField
      aria-label='Person'
      value={v.employeeId}
      onChange={(e) => set('employeeId', e.target.value)}
      selectClassName={inputClass}
    >
      <option value=''>Choose a person…</option>
      {options.people
        .filter((p) => p.id !== a.holder?.id)
        .map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
            {p.designation ? ` · ${p.designation}` : ''}
          </option>
        ))}
    </SelectField>
    <SelectField
      aria-label='Zone'
      value={v.zoneId}
      onChange={(e) => set('zoneId', e.target.value)}
      selectClassName={inputClass}
    >
      <option value=''>Zone: their base zone (or where it is now)</option>
      {options.zones.map((z) => (
        <option key={z.id} value={z.id}>
          Zone: {z.name}
        </option>
      ))}
    </SelectField>
    {a.category.kind === 'lab' && (
      <InputField
        label='Lent until'
        type='date'
        min={opsToday()}
        value={v.dueOn}
        onChange={(e) => set('dueOn', e.target.value)}
        inputClassName='focus:border-brand-500 focus:outline-none'
      />
    )}
  </>
);

export default HandOverFields;
