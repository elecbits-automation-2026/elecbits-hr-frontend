import { LinkButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import type { Employee } from '@typeDefs/services/api/employees.api.service.type';

import { deptOf, EMPTY_FILTER, NONE, roleOf } from './peopleFilter';
import type { PeopleFilter } from '@typeDefs/components/Hrbp/People/peopleFilter.type';

/** The compact size these filter fields use. */
const selectClass = 'px-2 py-1.5';

/** Search + department + role (designation), shared by the Roster and Employment tabs. */
const PeopleFilters = ({
  employees,
  value,
  onChange,
  shown,
}: {
  employees: Employee[];
  value: PeopleFilter;
  onChange: (f: PeopleFilter) => void;
  shown: number;
}) => {
  const departments = [...new Set(employees.map(deptOf))].sort((a, b) =>
    a === NONE ? 1 : b === NONE ? -1 : a.localeCompare(b),
  );
  // Roles follow the department pick, so the list only offers what can match.
  const roles = [
    ...new Set(
      employees.filter((e) => !value.department || deptOf(e) === value.department).map(roleOf),
    ),
  ].sort((a, b) => (a === NONE ? 1 : b === NONE ? -1 : a.localeCompare(b)));
  const active = value.search || value.department || value.role;

  return (
    <div className='flex flex-wrap items-center gap-2'>
      <InputField
        aria-label='Search name, email, code'
        type='search'
        value={value.search}
        onChange={(e) => onChange({ ...value, search: e.target.value })}
        placeholder='Search name, email, code…'
        className='min-w-56'
        inputClassName={selectClass}
      />
      <SelectField
        aria-label='Department'
        selectClassName={selectClass}
        value={value.department}
        onChange={(e) => onChange({ ...value, department: e.target.value, role: '' })}
      >
        <option value=''>Every department</option>
        {departments.map((d) => (
          <option key={d} value={d}>
            {d === NONE ? 'No department' : d}
          </option>
        ))}
      </SelectField>
      <SelectField
        aria-label='Role'
        selectClassName={selectClass}
        value={value.role}
        onChange={(e) => onChange({ ...value, role: e.target.value })}
      >
        <option value=''>Every role</option>
        {roles.map((r) => (
          <option key={r} value={r}>
            {r === NONE ? 'No designation' : r}
          </option>
        ))}
      </SelectField>
      <span className='text-sm text-slate-500'>
        {shown} {shown === 1 ? 'person' : 'people'}
      </span>
      {active && (
        <LinkButton onClick={() => onChange(EMPTY_FILTER)} className='hover:underline'>
          Clear filters
        </LinkButton>
      )}
    </div>
  );
};

export default PeopleFilters;
