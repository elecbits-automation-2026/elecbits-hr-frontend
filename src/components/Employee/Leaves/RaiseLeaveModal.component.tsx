import { useState, type FormEvent } from 'react';

import type {
  CreateLeaveRequestInput,
  LeaveDayPart,
  LeaveType,
} from '@typeDefs/services/api/leaves.api.service.type';
import { LEAVE_TYPE_LABELS } from '@constants/Common/leaves/leave.constants';
import { usePublicSettings } from '@hooks/Common/usePublicSettings.hook';
import { useRaiseLeave } from '@hooks/Employee/Leaves/mutation/useRaiseLeave.hook';
import { useLeaveApprovalRoute } from '@hooks/Employee/Leaves/query/useLeaveApprovalRoute.hook';
import { useLeaveDayCount } from '@hooks/Employee/Leaves/query/useLeaveDayCount.hook';
import { apiErrorMessage } from '@utils/apiError';
import {
  IconButton,
  PrimaryButton,
  SecondaryButton,
} from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import TextareaField from '@components/Common/Form/TextareaField.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import { LABEL_CLASS } from '@constants/Common/ui/form.constants';

/** Sick leave of MORE than this many days needs the certificate up front (backend SICK_CERT_AFTER_DAYS). */
const SICK_CERT_AFTER_DAYS = 3;
const CERT_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
const CERT_MAX_BYTES = 10 * 1024 * 1024;

/**
 * Mon–Fri days in the range, only a floor while the server's count loads
 * (it never counts a working Saturday or a holiday, so it can't wrongly say
 * "required"). The server's /leaves/day-count is the real number.
 */
const weekdaysBetween = (from: string, to: string): number => {
  if (!from || !to || to < from) return 0;
  let n = 0;
  for (let t = Date.parse(from); t <= Date.parse(to); t += 86_400_000) {
    const d = new Date(t).getUTCDay();
    if (d !== 0 && d !== 6) n += 1;
  }
  return n;
};

/**
 * Raise a leave: full days are a range; a half day collapses to one date plus
 * which half. The backend recomputes days and enforces overlap/balance rules,
 * this form only collects the request. `types` comes from the balances
 * response, so a type the caller isn't entitled to (menstrual) never shows.
 * `initialStart` / `initialEnd` prefill the dates (e.g. "Apply leave for this
 * day" from an absent day on the attendance calendar).
 */
const RaiseLeaveModal = ({
  types,
  onClose,
  initialStart = '',
  initialEnd = '',
}: {
  types: LeaveType[];
  onClose: () => void;
  initialStart?: string;
  initialEnd?: string;
}) => {
  const [type, setType] = useState<LeaveType>(types[0] ?? 'sick');
  const [half, setHalf] = useState(false);
  const [dayPart, setDayPart] = useState<Exclude<LeaveDayPart, 'full'>>('first_half');
  const [startDate, setStartDate] = useState(initialStart);
  const [endDate, setEndDate] = useState(initialEnd || initialStart);
  const [reason, setReason] = useState('');
  const [certificate, setCertificate] = useState<File | null>(null);
  const { leaveWindowDays } = usePublicSettings();
  // Who this type of request will go to, the backend's own routing rule.
  const { approvalRoute: r } = useLeaveApprovalRoute(type);
  const goesTo = !r
    ? null
    : r.selfApproved
      ? 'Approved automatically, you are at the top of the org chart.'
      : r.rm && r.hr
        ? `Goes to ${r.rm.name} (your manager), then HR.`
        : r.rm
          ? `Goes to ${r.rm.name} (your manager).`
          : 'Goes to HR.';
  // The server's working-day count for the range, the same rule raising
  // uses, so a working Saturday counts here too (it used to be skipped).
  const rangeOk =
    !half &&
    !!startDate &&
    !!endDate &&
    endDate >= startDate &&
    startDate.slice(0, 4) === endDate.slice(0, 4);
  const { dayCount } = useLeaveDayCount(startDate, endDate, rangeOk);
  const days = half ? 0.5 : rangeOk ? (dayCount?.days ?? null) : null;
  const certAfter = dayCount?.sickCertificateAfterDays ?? SICK_CERT_AFTER_DAYS;
  // Sick leave of more than 3 days: the medical certificate goes with the
  // request (learner, 2026-11-05); it can't be approved without one.
  const sickLong =
    type === 'sick' && !half && (days ?? weekdaysBetween(startDate, endDate)) > certAfter;
  const certProblem =
    certificate === null
      ? null
      : !CERT_TYPES.includes(certificate.type)
        ? 'The certificate must be a PDF, JPG or PNG'
        : certificate.size > CERT_MAX_BYTES
          ? 'The certificate must be 10 MB or smaller'
          : null;
  // Planned leave has to be raised ahead (the backend enforces the same rule).
  const noticeDays = type === 'earned' || type === 'vacation_family' ? leaveWindowDays[type] : 0;
  const earliest =
    noticeDays > 0
      ? new Date(Date.now() + noticeDays * 86_400_000).toLocaleDateString('en-CA')
      : undefined;

  const { raiseLeave, isRaisingLeave, raiseLeaveError } = useRaiseLeave();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const input: CreateLeaveRequestInput = {
      type,
      startDate,
      endDate: half ? startDate : endDate,
      dayPart: half ? dayPart : 'full',
    };
    if (reason.trim()) input.reason = reason.trim();
    raiseLeave({ input, certificate }, { onSuccess: onClose });
  };

  return (
    <ModalShell onClose={onClose}>
      <form
        onSubmit={submit}
        className='max-h-full w-full max-w-md space-y-4 overflow-y-auto rounded-xl bg-white p-6 shadow-lg'
      >
        <div className='flex items-center justify-between'>
          <h2 className='text-lg font-semibold text-slate-800'>Request leave</h2>
          <IconButton
            onClick={onClose}
            aria-label='Close'
            className='h-auto w-auto hover:bg-transparent hover:text-slate-600'
          >
            ✕
          </IconButton>
        </div>

        <div className='grid grid-cols-2 gap-3'>
          <SelectField
            label='Type'
            value={type}
            onChange={(e) => setType(e.target.value as LeaveType)}
            options={types.map((t) => ({ value: t, label: LEAVE_TYPE_LABELS[t] }))}
          />
          <SelectField
            label='Duration'
            value={half ? 'half' : 'full'}
            onChange={(e) => setHalf(e.target.value === 'half')}
            options={[
              { value: 'full', label: 'Full day(s)' },
              { value: 'half', label: 'Half day' },
            ]}
          />
        </div>

        <div className='grid grid-cols-2 gap-3'>
          <InputField
            label={half ? 'Date' : 'From'}
            type='date'
            required
            min={earliest}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          {half ? (
            <SelectField
              label='Which half'
              value={dayPart}
              onChange={(e) => setDayPart(e.target.value as Exclude<LeaveDayPart, 'full'>)}
              options={[
                { value: 'first_half', label: 'First half' },
                { value: 'second_half', label: 'Second half' },
              ]}
            />
          ) : (
            <InputField
              label='To'
              type='date'
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          )}
        </div>

        {goesTo && <p className='text-xs font-medium text-slate-600'>{goesTo}</p>}
        <p className='text-xs text-slate-500'>
          {days !== null && !half && (
            <span className='font-medium text-slate-700'>
              {days} working {days === 1 ? 'day' : 'days'}.{' '}
            </span>
          )}
          Sundays, off Saturdays and company holidays inside the range don’t count; working
          Saturdays do.
        </p>
        {noticeDays > 0 && (
          <p className='text-xs text-amber-700'>
            {LEAVE_TYPE_LABELS[type]} must be applied for at least {noticeDays} days before it
            starts.
          </p>
        )}

        {type === 'sick' && (
          <div className='space-y-1'>
            <label htmlFor='raise-leave-certificate' className={LABEL_CLASS}>
              Medical certificate{' '}
              {sickLong
                ? `(required, sick leave of more than ${certAfter} working days)`
                : '(optional)'}
            </label>
            <input
              id='raise-leave-certificate'
              type='file'
              accept={CERT_TYPES.join(',')}
              onChange={(e) => setCertificate(e.target.files?.[0] ?? null)}
              className='block w-full text-sm text-slate-600 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm file:text-slate-700 hover:file:bg-slate-200'
            />
            {certProblem && <p className='text-xs text-red-600'>{certProblem}</p>}
          </div>
        )}

        <TextareaField
          label='Reason (optional)'
          rows={2}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          textareaClassName='min-h-20'
        />

        {raiseLeaveError && (
          <p className='text-sm text-red-600'>{apiErrorMessage(raiseLeaveError)}</p>
        )}

        <div className='flex justify-end gap-2 pt-2'>
          <SecondaryButton onClick={onClose}>Cancel</SecondaryButton>
          <PrimaryButton
            type='submit'
            loading={isRaisingLeave}
            loadingLabel='Submitting…'
            disabled={certProblem !== null || (sickLong && !certificate)}
            title={sickLong && !certificate ? 'Attach the medical certificate first' : undefined}
          >
            Submit request
          </PrimaryButton>
        </div>
      </form>
    </ModalShell>
  );
};

export default RaiseLeaveModal;
