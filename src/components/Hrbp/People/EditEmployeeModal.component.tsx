import { useState, type FormEvent } from 'react';

import type {
  Employee,
  UpdateEmployeeInput,
} from '@typeDefs/services/api/employees.api.service.type';
import type { EmploymentType } from '@typeDefs/services/api/reimbursements.api.service.type';
import { homeUnits } from '@utils/departments';
import { apiErrorMessage } from '@utils/apiError';
import {
  DangerButton,
  DangerOutlineButton,
  IconButton,
  PrimaryButton,
  SecondaryButton,
} from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import DesignationSelect from '@components/Common/OrgLists/DesignationSelect.component';
import LocationSelect from '@components/Common/OrgLists/LocationSelect.component';
import { useDepartments } from '@hooks/Hrbp/Departments/query/useDepartments.hook';
import { useUpdateEmployee } from '@hooks/Hrbp/People/mutation/useUpdateEmployee.hook';
import { useEmployees } from '@hooks/Hrbp/People/query/useEmployees.hook';

const EMPLOYMENT_TYPES: EmploymentType[] = ['intern', 'permanent', 'contract'];
const GENDERS = ['Male', 'Female', 'Other', 'Prefer not to say'];

const inputClass = 'w-full rounded-md border border-slate-300 px-3 py-2 text-sm';
const labelClass = 'block text-xs font-medium text-slate-600';

/** Every editable field as the form holds it (strings; '' = blank). */
const formOf = (e: Employee) => ({
  firstName: e.firstName ?? '',
  middleName: e.middleName ?? '',
  lastName: e.lastName ?? '',
  email: e.email,
  employeeCode: e.employeeCode,
  phone: e.phone ?? '',
  reportsTo: e.reportsTo ?? '',
  departmentId: e.departmentId ?? '',
  locationId: e.locationId ?? '',
  designationId: e.designationId ?? '',
  employmentType: (e.employmentType ?? '') as '' | EmploymentType,
  dateOfJoining: e.dateOfJoining ?? '',
  offerDate: e.offerDate ?? '',
  confirmationDate: e.confirmationDate ?? '',
  noticeDays: e.noticeDays === null ? '' : String(e.noticeDays),
  // Personal profile details: HR can fill what the person hasn't yet.
  gender: e.gender ?? '',
  dateOfBirth: e.dateOfBirth ?? '',
  personalEmail: e.personalEmail ?? '',
  preferredContactEmail: e.preferredContactEmail ?? '',
  currentAddress: e.currentAddress ?? '',
  permanentAddress: e.permanentAddress ?? '',
  workUpdateSheetLink: e.workUpdateSheetLink ?? '',
});
type Form = ReturnType<typeof formOf>;

/**
 * HR's record editor (hrbp.people update): placement, terms and status.
 * Only CHANGED fields are sent, so untouched blanks stay untouched. The
 * backend refuses reporting cycles, deactivating yourself or the
 * administration account, and "active" on anything but a deactivated record
 * (an invited person becomes active by claiming). Deactivation ends every
 * session at once; history is kept, nothing is deleted.
 */
const EditEmployeeModal = ({ employee, onClose }: { employee: Employee; onClose: () => void }) => {
  const initial = formOf(employee);
  const [form, setForm] = useState<Form>(initial);
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm({ ...form, [k]: v });

  const { employees } = useEmployees();
  const { departments } = useDepartments();

  // A manager must be live and can't be the person themselves (the backend
  // also refuses anyone further down their own chain).
  const managers = (employees ?? []).filter((e) => e.status !== 'inactive' && e.id !== employee.id);
  const directReports = (employees ?? []).filter(
    (e) => e.reportsTo === employee.id && e.status !== 'inactive',
  );

  // Two separate instances, so saving and the status change each show their own state.
  const {
    updateEmployee: save,
    isUpdatingEmployee: isSaving,
    updateEmployeeError: saveError,
  } = useUpdateEmployee(employee.id);
  const {
    updateEmployee: updateStatus,
    isUpdatingEmployee: isSettingStatus,
    updateEmployeeError: setStatusError,
  } = useUpdateEmployee(employee.id);
  const setStatus = (status: 'active' | 'inactive') =>
    updateStatus({ status }, { onSuccess: () => onClose() });

  const changes = (): UpdateEmployeeInput => {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(form) as (keyof Form)[]) {
      const now = form[k].trim();
      if (now === initial[k].trim() || now === '') continue;
      out[k] = k === 'noticeDays' ? Number(now) : now;
    }
    return out as UpdateEmployeeInput;
  };
  const pending = changes();
  const nothingChanged = Object.keys(pending).length === 0;

  const text = (k: keyof Form, label: string, props: Record<string, unknown> = {}) => (
    <InputField
      id={`edit-${k}`}
      label={label}
      value={form[k]}
      onChange={(e) => set(k, e.target.value as Form[typeof k])}
      {...props}
    />
  );

  const textArea = (k: keyof Form, label: string) => (
    <TextareaField
      id={`edit-${k}`}
      label={label}
      rows={2}
      value={form[k]}
      onChange={(e) => set(k, e.target.value as Form[typeof k])}
      textareaClassName='min-h-20'
    />
  );

  return (
    <ModalShell onClose={onClose}>
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          save(pending, { onSuccess: () => onClose() });
        }}
        className='max-h-full w-full max-w-lg space-y-4 overflow-y-auto rounded-xl bg-white p-6 shadow-lg'
      >
        <div className='flex items-center justify-between'>
          <h2 className='text-lg font-semibold text-slate-800'>
            Edit {employee.name}
            <span className='ml-2 font-mono text-xs font-normal text-slate-500'>
              {employee.status}
            </span>
          </h2>
          <IconButton
            onClick={onClose}
            aria-label='Close'
            className='h-auto w-auto text-sm hover:bg-transparent hover:text-slate-600'
          >
            ✕
          </IconButton>
        </div>

        <div className='grid grid-cols-3 gap-3'>
          {text('firstName', 'First name')}
          {text('middleName', 'Middle name')}
          {text('lastName', 'Last name')}
        </div>
        <div className='grid grid-cols-2 gap-3'>
          {text('email', 'Company email', { type: 'email' })}
          {text('employeeCode', 'Employee code')}
        </div>
        <div className='grid grid-cols-2 gap-3'>
          {text('phone', 'Phone (10 digits)', { inputMode: 'numeric', pattern: '\\d{10}' })}
          <div className='space-y-1'>
            <label htmlFor='edit-designationId' className={labelClass}>
              Designation
            </label>
            <DesignationSelect
              id='edit-designationId'
              value={form.designationId}
              onChange={(v) => set('designationId', v)}
              className={inputClass}
              emptyLabel='Not set'
            />
          </div>
        </div>

        <div className='grid grid-cols-2 gap-3'>
          <SelectField
            id='edit-reportsTo'
            label='Reporting manager'
            value={form.reportsTo}
            onChange={(e) => set('reportsTo', e.target.value)}
          >
            {!form.reportsTo && <option value=''>Not set</option>}
            {managers.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}, {m.employeeCode}
              </option>
            ))}
          </SelectField>
        </div>

        <div className='grid grid-cols-2 gap-3'>
          <SelectField
            id='edit-departmentId'
            label='Department'
            value={form.departmentId}
            onChange={(e) => set('departmentId', e.target.value)}
          >
            {!form.departmentId && <option value=''>Not set</option>}
            {homeUnits(departments).map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </SelectField>
          <div className='space-y-1'>
            <label htmlFor='edit-locationId' className={labelClass}>
              Location
            </label>
            <LocationSelect
              id='edit-locationId'
              value={form.locationId}
              onChange={(v) => set('locationId', v)}
              className={inputClass}
              emptyLabel='Not set'
            />
          </div>
        </div>

        <div className='grid grid-cols-2 gap-3'>
          <SelectField
            id='edit-employmentType'
            label='Employment type'
            value={form.employmentType}
            onChange={(e) => set('employmentType', e.target.value as '' | EmploymentType)}
          >
            {!form.employmentType && <option value=''>Not set</option>}
            {EMPLOYMENT_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </SelectField>
          {text('noticeDays', 'Notice period (days)', { type: 'number', min: 0 })}
        </div>

        <div className='grid grid-cols-3 gap-3'>
          {text('dateOfJoining', 'Joining date', { type: 'date' })}
          {text('offerDate', 'Offer date', { type: 'date' })}
          {text('confirmationDate', 'Confirmation date', { type: 'date' })}
        </div>

        <section className='space-y-3 border-t border-slate-100 pt-4'>
          <h3 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>
            Personal details
          </h3>
          <div className='grid grid-cols-2 gap-3'>
            <SelectField
              id='edit-gender'
              label='Gender'
              value={form.gender}
              onChange={(e) => set('gender', e.target.value)}
            >
              {!form.gender && <option value=''>Not set</option>}
              {GENDERS.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </SelectField>
            {text('dateOfBirth', 'Date of birth', { type: 'date' })}
          </div>
          <div className='grid grid-cols-2 gap-3'>
            {text('personalEmail', 'Personal email', { type: 'email' })}
            <SelectField
              id='edit-preferredContactEmail'
              label='Preferred contact email'
              value={form.preferredContactEmail}
              onChange={(e) => set('preferredContactEmail', e.target.value)}
            >
              {!form.preferredContactEmail && <option value=''>Not set</option>}
              <option value='company'>company</option>
              <option value='personal'>personal</option>
            </SelectField>
          </div>
          <div className='grid grid-cols-2 gap-3'>
            {textArea('currentAddress', 'Current address')}
            {textArea('permanentAddress', 'Permanent address')}
          </div>
          {text('workUpdateSheetLink', 'Work update sheet link', {
            type: 'url',
            placeholder: 'https://',
          })}
        </section>

        {saveError && <p className='text-sm text-red-600'>{apiErrorMessage(saveError)}</p>}
        <div className='flex justify-end gap-2'>
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton
            type='submit'
            disabled={nothingChanged}
            loading={isSaving}
            loadingLabel='Saving…'
            className='disabled:opacity-40'
          >
            Save changes
          </PrimaryButton>
        </div>

        <section className='space-y-2 border-t border-slate-100 pt-4'>
          <h3 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>Status</h3>
          {employee.status === 'inactive' ? (
            <div className='flex flex-wrap items-center justify-between gap-2'>
              <p className='text-sm text-slate-500'>
                Deactivated. Reactivating lets them sign in again with a fresh login.
              </p>
              <SecondaryButton
                className='px-3 py-1.5 text-slate-700 disabled:opacity-40'
                loading={isSettingStatus}
                onClick={() => setStatus('active')}
              >
                Reactivate
              </SecondaryButton>
            </div>
          ) : (
            <div className='space-y-2'>
              <p className='text-sm text-slate-500'>
                Deactivating signs them out everywhere at once and blocks sign-in. Their history
                stays; nothing is deleted.
              </p>
              {directReports.length > 0 && (
                <p className='rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800'>
                  {directReports.length}{' '}
                  {directReports.length === 1 ? 'person reports' : 'people report'} to{' '}
                  {employee.name} ({directReports.map((r) => r.name).join(', ')}). Give them a new
                  manager first.
                </p>
              )}
              <div className='flex justify-end'>
                {confirmDeactivate ? (
                  <DangerButton
                    className='px-3 py-1.5 disabled:opacity-40'
                    loading={isSettingStatus}
                    onClick={() => setStatus('inactive')}
                  >
                    Yes, deactivate {employee.name}
                  </DangerButton>
                ) : (
                  <DangerOutlineButton
                    disabled={isSettingStatus}
                    onClick={() => setConfirmDeactivate(true)}
                    className='border-red-200 px-3 py-1.5 disabled:opacity-40'
                  >
                    Deactivate
                  </DangerOutlineButton>
                )}
              </div>
            </div>
          )}
          {setStatusError && (
            <p className='text-sm text-red-600'>{apiErrorMessage(setStatusError)}</p>
          )}
        </section>
      </form>
    </ModalShell>
  );
};

export default EditEmployeeModal;
