import { useState, type FormEvent } from 'react';

import type { CreateEmployeeInput } from '@typeDefs/services/api/employees.api.service.type';
import type { EmploymentType } from '@typeDefs/services/api/reimbursements.api.service.type';
import { homeUnits } from '@utils/departments';
import { apiErrorMessage } from '@utils/apiError';
import {
  IconButton,
  PrimaryButton,
  SecondaryButton,
} from '@components/Common/Buttons/Buttons.component';
import { FieldLabel } from '@components/Common/Form/FieldFrame.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import DesignationSelect from '@components/Common/OrgLists/DesignationSelect.component';
import LocationSelect from '@components/Common/OrgLists/LocationSelect.component';
import { useCreateDepartment } from '@hooks/Hrbp/Departments/mutation/useCreateDepartment.hook';
import { useDepartments } from '@hooks/Hrbp/Departments/query/useDepartments.hook';
import { useCreateEmployee } from '@hooks/Hrbp/People/mutation/useCreateEmployee.hook';
import { useEmployeeNextCode } from '@hooks/Hrbp/People/query/useEmployeeNextCode.hook';
import { useEmployees } from '@hooks/Hrbp/People/query/useEmployees.hook';

const EMPLOYMENT_TYPES: EmploymentType[] = ['intern', 'permanent', 'contract'];

const inputClass = 'w-full rounded-md border border-slate-300 px-3 py-2 text-sm';

/**
 * Top-down employee creation (§5.3): the reporting manager is required and
 * must already exist, so the RM select is fed from the same roster the page
 * shows. The backend attaches the Employee role and writes the audit row,
 * this form only collects the record.
 */
const AddEmployeeModal = ({ onClose }: { onClose: () => void }) => {
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  // null until HR types one, the suggested next code shows meanwhile.
  const [typedCode, setTypedCode] = useState<string | null>(null);
  const [phone, setPhone] = useState('');
  const [reportsTo, setReportsTo] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [newDeptName, setNewDeptName] = useState('');
  const [locationId, setLocationId] = useState('');
  const [designationId, setDesignationId] = useState('');
  const [employmentType, setEmploymentType] = useState<'' | EmploymentType>('');
  const [dateOfJoining, setDateOfJoining] = useState('');
  const [offerDate, setOfferDate] = useState('');
  const [confirmationDate, setConfirmationDate] = useState('');
  const [noticeDays, setNoticeDays] = useState('');

  const { employees } = useEmployees();
  const { departments } = useDepartments();
  const { suggestedCode: suggested } = useEmployeeNextCode();
  const employeeCode = typedCode ?? suggested?.employeeCode ?? '';

  const managers = (employees ?? []).filter((e) => e.status !== 'inactive');

  const { createDepartment, isCreatingDepartment, createDepartmentError } = useCreateDepartment();
  const { createEmployee, isCreatingEmployee, createEmployeeError } = useCreateEmployee();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    // The backend schema is strict and phone has a min length, send only
    // the optional fields that actually hold a value. The full name is
    // derived server-side from first + middle + last.
    const input: CreateEmployeeInput = {
      firstName: firstName.trim(),
      email,
      employeeCode,
      reportsTo,
    };
    if (middleName.trim()) input.middleName = middleName.trim();
    if (lastName.trim()) input.lastName = lastName.trim();
    if (phone.trim()) input.phone = phone.trim();
    if (departmentId) input.departmentId = departmentId;
    if (locationId) input.locationId = locationId;
    if (designationId) input.designationId = designationId;
    if (employmentType) input.employmentType = employmentType;
    if (dateOfJoining) input.dateOfJoining = dateOfJoining;
    if (offerDate) input.offerDate = offerDate;
    if (confirmationDate) input.confirmationDate = confirmationDate;
    if (noticeDays.trim()) input.noticeDays = Number(noticeDays);
    createEmployee(input, { onSuccess: () => onClose() });
  };

  return (
    <ModalShell onClose={onClose}>
      <form
        onSubmit={submit}
        className='max-h-full w-full max-w-lg space-y-4 overflow-y-auto rounded-xl bg-white p-6 shadow-lg'
      >
        <div className='flex items-center justify-between'>
          <h2 className='text-lg font-semibold text-slate-800'>Add employee</h2>
          <IconButton
            onClick={onClose}
            aria-label='Close'
            className='h-auto w-auto text-sm hover:bg-transparent hover:text-slate-600'
          >
            ✕
          </IconButton>
        </div>

        <div className='grid grid-cols-3 gap-3'>
          <InputField
            label='First name'
            required
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            placeholder='Asha'
          />
          <InputField
            label='Middle name'
            value={middleName}
            onChange={(e) => setMiddleName(e.target.value)}
          />
          <InputField
            label='Last name'
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            placeholder='Verma'
          />
        </div>

        <InputField
          label='Company email'
          type='email'
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder='asha@elecbits.in'
        />

        <div className='grid grid-cols-2 gap-3'>
          <InputField
            label='Employee code'
            required
            value={employeeCode}
            onChange={(e) => setTypedCode(e.target.value)}
            placeholder='EB-0002'
          />
        </div>

        <InputField
          label='Phone (optional)'
          aria-label='Phone'
          value={phone}
          inputMode='numeric'
          maxLength={10}
          // 10 digits exactly (user decision): strip non-digits, cap at 10.
          onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
        />

        <SelectField
          label='Reporting manager'
          required
          value={reportsTo}
          onChange={(e) => setReportsTo(e.target.value)}
          placeholder='Select a manager…'
        >
          {managers.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}, {m.employeeCode}
            </option>
          ))}
        </SelectField>

        <div className='space-y-1'>
          <SelectField
            label='Department'
            value={departmentId}
            onChange={(e) => setDepartmentId(e.target.value)}
            placeholder='No department'
            options={homeUnits(departments).map((d) => ({ value: d.id, label: d.name }))}
          />
          <div className='flex gap-2 pt-1'>
            <InputField
              aria-label='New department name'
              value={newDeptName}
              onChange={(e) => setNewDeptName(e.target.value)}
              className='flex-1'
              placeholder='New department name'
            />
            <SecondaryButton
              className='shrink-0 px-3'
              disabled={!newDeptName.trim()}
              loading={isCreatingDepartment}
              onClick={() =>
                createDepartment(
                  { name: newDeptName.trim() },
                  {
                    onSuccess: (dept) => {
                      setDepartmentId(dept.id);
                      setNewDeptName('');
                    },
                  },
                )
              }
            >
              Add
            </SecondaryButton>
          </div>
          {createDepartmentError && (
            <p className='text-xs text-red-600'>{apiErrorMessage(createDepartmentError)}</p>
          )}
        </div>

        <div className='space-y-1'>
          <FieldLabel htmlFor='add-locationId'>Location</FieldLabel>
          <LocationSelect
            id='add-locationId'
            value={locationId}
            onChange={setLocationId}
            className={inputClass}
          />
        </div>

        <div className='grid grid-cols-2 gap-3'>
          <div className='space-y-1'>
            <FieldLabel htmlFor='add-designationId'>Designation</FieldLabel>
            <DesignationSelect
              id='add-designationId'
              value={designationId}
              onChange={setDesignationId}
              className={inputClass}
            />
          </div>
          <SelectField
            label='Employment type'
            value={employmentType}
            onChange={(e) => setEmploymentType(e.target.value as '' | EmploymentType)}
            placeholder='-'
            options={EMPLOYMENT_TYPES.map((t) => ({ value: t, label: t }))}
          />
        </div>

        <div className='grid grid-cols-2 gap-3'>
          <InputField
            label='Date of joining'
            type='date'
            value={dateOfJoining}
            onChange={(e) => setDateOfJoining(e.target.value)}
          />
          <InputField
            label='Offer date'
            type='date'
            value={offerDate}
            onChange={(e) => setOfferDate(e.target.value)}
          />
          <InputField
            label='Confirmation date'
            type='date'
            value={confirmationDate}
            onChange={(e) => setConfirmationDate(e.target.value)}
          />
          <InputField
            label='Notice (days)'
            type='number'
            min={0}
            value={noticeDays}
            onChange={(e) => setNoticeDays(e.target.value)}
            placeholder='30'
          />
        </div>

        {createEmployeeError && (
          <p className='text-sm text-red-600'>{apiErrorMessage(createEmployeeError)}</p>
        )}

        <div className='flex justify-end gap-2 pt-2'>
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton type='submit' loading={isCreatingEmployee} loadingLabel='Adding…'>
            Add employee
          </PrimaryButton>
        </div>
      </form>
    </ModalShell>
  );
};

export default AddEmployeeModal;
