import { useState, type FormEvent } from 'react';

import type { IncompleteRecord } from '@typeDefs/services/api/employees.api.service.type';
import { PrimaryButton, RowButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import { useDepartments } from '@hooks/Hrbp/Departments/query/useDepartments.hook';
import { useDesignations } from '@hooks/Hrbp/Designations/query/useDesignations.hook';
import { useUpdateEmployee } from '@hooks/Hrbp/People/mutation/useUpdateEmployee.hook';
import { useIncompleteEmployees } from '@hooks/Hrbp/People/query/useIncompleteEmployees.hook';
import { homeUnits } from '@utils/departments';
import { apiErrorMessage } from '@utils/apiError';

/** The compact size these inline fields use. */
const inputClass = 'px-2 py-1.5';

const FIELD_LABELS: Record<IncompleteRecord['missing'][number], string> = {
  dateOfJoining: 'joining date',
  departmentId: 'department',
  designationId: 'designation',
};

const MANAGER_ISSUE: Record<NonNullable<IncompleteRecord['managerIssue']>, string> = {
  none: 'No manager set',
  left: 'Their manager has left',
};

/** One record's inline completion form, only the missing fields are asked. */
const CompleteRow = ({ record }: { record: IncompleteRecord }) => {
  const { employee, missing, managerIssue } = record;
  const [dateOfJoining, setDateOfJoining] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [designationId, setDesignationId] = useState('');

  const { departments } = useDepartments(missing.includes('departmentId'));
  const { designations } = useDesignations(missing.includes('designationId'));

  const {
    updateEmployee,
    isUpdatingEmployee: isSaving,
    updateEmployeeError: saveError,
  } = useUpdateEmployee(employee.id);
  const save = () =>
    updateEmployee({
      ...(dateOfJoining ? { dateOfJoining } : {}),
      ...(departmentId ? { departmentId } : {}),
      ...(designationId ? { designationId } : {}),
    });

  const nothingEntered = !dateOfJoining && !departmentId && !designationId;

  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        save();
      }}
      className='flex flex-wrap items-center gap-2 border-t border-amber-100 py-2.5 first:border-t-0'
    >
      <span className='min-w-40 flex-1 text-sm'>
        <span className='font-medium text-slate-800'>{employee.name}</span>
        <span className='ml-2 font-mono text-xs text-slate-500'>{employee.employeeCode}</span>
        {missing.length > 0 && (
          <span className='block text-xs text-amber-700'>
            Missing {missing.map((f) => FIELD_LABELS[f]).join(', ')}
          </span>
        )}
        {managerIssue && (
          <span className='block text-xs text-amber-700'>
            {MANAGER_ISSUE[managerIssue]}, set a new one on their record
          </span>
        )}
      </span>
      {missing.includes('dateOfJoining') && (
        <InputField
          type='date'
          aria-label='Joining date'
          value={dateOfJoining}
          onChange={(e) => setDateOfJoining(e.target.value)}
          inputClassName={inputClass}
        />
      )}
      {missing.includes('departmentId') && (
        <SelectField
          aria-label='Department'
          value={departmentId}
          onChange={(e) => setDepartmentId(e.target.value)}
          selectClassName={inputClass}
        >
          <option value=''>Department…</option>
          {homeUnits(departments).map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </SelectField>
      )}
      {missing.includes('designationId') && (
        <SelectField
          aria-label='Designation'
          value={designationId}
          onChange={(e) => setDesignationId(e.target.value)}
          selectClassName={inputClass}
        >
          <option value=''>Designation…</option>
          {designations?.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </SelectField>
      )}
      {missing.length > 0 && (
        <PrimaryButton
          type='submit'
          size='sm'
          className='py-1.5 disabled:opacity-40'
          disabled={nothingEntered}
          loading={isSaving}
        >
          Save
        </PrimaryButton>
      )}
      {saveError && (
        <span className='basis-full text-xs text-red-600'>{apiErrorMessage(saveError)}</span>
      )}
    </form>
  );
};

/**
 * HR's incomplete-records strip (refinement plan, Phase 1): live records the
 * Admin invite (or an older import) left without a joining date, department
 * or designation, each completable inline. Hidden when everyone is complete.
 */
const IncompleteRecords = () => {
  const [open, setOpen] = useState(false);
  const { incompleteRecords } = useIncompleteEmployees();

  if (!incompleteRecords || incompleteRecords.length === 0) return null;
  const n = incompleteRecords.length;

  return (
    <section className='rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-3'>
      <RowButton
        onClick={() => setOpen(!open)}
        className='flex w-full items-center justify-between text-left text-sm whitespace-normal'
      >
        <span>
          <span className='font-medium text-amber-800'>
            {n} {n === 1 ? 'record is' : 'records are'} incomplete
          </span>
          <span className='ml-2 text-amber-700'>
            , missing a joining date, department, designation or a working manager
          </span>
        </span>
        <span className='text-xs text-amber-700'>{open ? 'Hide' : 'Complete them'}</span>
      </RowButton>
      {open && (
        <div className='mt-2'>
          {incompleteRecords.map((r) => (
            <CompleteRow key={r.employee.id} record={r} />
          ))}
        </div>
      )}
    </section>
  );
};

export default IncompleteRecords;
