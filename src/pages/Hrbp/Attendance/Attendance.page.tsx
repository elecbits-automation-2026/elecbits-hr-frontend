import { useState, type FormEvent } from 'react';

import MonthCalendar from '@components/Common/Attendance/MonthCalendar.component';
import {
  DangerButton,
  LinkButton,
  PrimaryButton,
  SecondaryButton,
  SubtleLinkButton,
} from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import SelectField from '@components/Common/Form/SelectField.component';
import { TableSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { useAddHoliday } from '@hooks/Hrbp/Attendance/mutation/useAddHoliday.hook';
import { useExportAttendanceCsv } from '@hooks/Hrbp/Attendance/mutation/useExportAttendanceCsv.hook';
import { useHrMarkAttendance } from '@hooks/Hrbp/Attendance/mutation/useHrMarkAttendance.hook';
import { useRemoveHoliday } from '@hooks/Hrbp/Attendance/mutation/useRemoveHoliday.hook';
import { useHolidays } from '@hooks/Hrbp/Attendance/query/useHolidays.hook';
import { useOrgAttendance } from '@hooks/Hrbp/Attendance/query/useOrgAttendance.hook';
import { useWfhQueue } from '@hooks/Hrbp/Attendance/query/useWfhQueue.hook';
import { useDepartments } from '@hooks/Hrbp/Departments/query/useDepartments.hook';
import { useLocations } from '@hooks/Hrbp/Locations/query/useLocations.hook';
import { homeUnits } from '@utils/departments';
import { apiErrorMessage } from '@utils/apiError';
import { downloadText } from '@utils/csv';
import { wfhSlots } from '@utils/approvals';

const currentMonth = () => new Date().toLocaleDateString('en-CA').slice(0, 7);

/** The HR attendance surface: org-wide month summaries + holiday management. */
const AttendancePage = () => {
  const [month, setMonth] = useState(currentMonth());
  const [holidayDate, setHolidayDate] = useState('');
  const [holidayName, setHolidayName] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [deptFilter, setDeptFilter] = useState('');
  const [zoneFilter, setZoneFilter] = useState('');

  const year = Number(month.slice(0, 4));
  const {
    orgAttendance: orgData,
    isLoadingOrgAttendance,
    orgAttendanceError,
  } = useOrgAttendance(month, zoneFilter, deptFilter);
  const { locations } = useLocations();
  const { wfhQueue } = useWfhQueue();

  const [markEmployee, setMarkEmployee] = useState('');
  const [markDate, setMarkDate] = useState('');
  const [markIn, setMarkIn] = useState('09:30');
  const [markOut, setMarkOut] = useState('18:30');
  const [markReason, setMarkReason] = useState('');

  // HR marks a missed day directly, recorded as `regularized`; a single-day
  // approved leave on that date is revoked and refunded by the backend.
  const { hrMark, isMarking, hrMarkError } = useHrMarkAttendance();
  const submitMark = () =>
    hrMark(
      {
        employeeId: markEmployee,
        date: markDate,
        checkInAt: new Date(`${markDate}T${markIn}:00`).toISOString(),
        checkOutAt: new Date(`${markDate}T${markOut}:00`).toISOString(),
        reason: markReason.trim(),
      },
      {
        onSuccess: () => {
          setMarkDate('');
          setMarkReason('');
        },
      },
    );

  const { holidays } = useHolidays(year);
  const { departments } = useDepartments();

  // CSV lands as a browser download (HRBP or PR access, enforced server-side),
  // with the same location + department filters as the table.
  const { exportCsv, isExportingCsv, exportCsvError } = useExportAttendanceCsv();

  const { addHoliday, isAddingHoliday, addHolidayError } = useAddHoliday();
  // Removing a holiday is two-step (user decision): first click arms the
  // inline confirmation, only "Yes" fires the mutation.
  const [confirmingHolidayId, setConfirmingHolidayId] = useState<string | null>(null);
  const { removeHoliday, isRemovingHoliday } = useRemoveHoliday();

  const submitHoliday = (e: FormEvent) => {
    e.preventDefault();
    addHoliday(
      { date: holidayDate, name: holidayName.trim() },
      {
        onSuccess: () => {
          setHolidayDate('');
          setHolidayName('');
        },
      },
    );
  };

  return (
    <div className='w-full space-y-4'>
      {/* Under 640 px the filters drop to their own row (N5), never squeezing the title. */}
      <div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
        <h1 className='text-2xl font-semibold text-slate-800'>Attendance</h1>
        <div className='grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center'>
          <InputField
            aria-label='Month'
            type='month'
            value={month}
            onChange={(e) => setMonth(e.target.value || currentMonth())}
          />
          <SelectField
            aria-label='Location'
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
          >
            <option value=''>All locations</option>
            {(locations ?? []).map((z) => (
              <option key={z.id} value={z.id}>
                {z.name}
              </option>
            ))}
          </SelectField>
          <SelectField
            aria-label='Department'
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
          >
            <option value=''>All departments</option>
            {homeUnits(departments).map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </SelectField>
          <SecondaryButton
            className='px-3'
            loading={isExportingCsv}
            loadingLabel='Exporting…'
            onClick={() =>
              exportCsv(
                { month, dept: deptFilter || undefined, zone: zoneFilter || undefined },
                { onSuccess: (csv) => downloadText(`attendance-${month}.csv`, csv) },
              )
            }
          >
            Export CSV
          </SecondaryButton>
        </div>
      </div>
      {exportCsvError && <p className='text-sm text-red-600'>{apiErrorMessage(exportCsvError)}</p>}

      <div className='rounded-xl border border-slate-200 bg-white p-5'>
        {isLoadingOrgAttendance && <TableSkeleton columns={9} label='Loading attendance' />}
        {orgAttendanceError && (
          <p className='text-sm text-red-600'>{apiErrorMessage(orgAttendanceError)}</p>
        )}
        {orgData && (
          <div className='overflow-x-auto'>
            <table className='w-full min-w-[640px] text-left text-sm'>
              <thead>
                <tr className='border-b border-slate-200 text-xs text-slate-500'>
                  <th className='sticky left-0 z-10 bg-white py-2 pr-3 font-medium'>Employee</th>
                  <th className='py-2 pr-3 font-medium'>Present</th>
                  <th className='py-2 pr-3 font-medium'>Absent</th>
                  <th className='py-2 pr-3 font-medium'>Leave</th>
                  <th className='py-2 pr-3 font-medium'>Remote</th>
                  <th className='py-2 pr-3 font-medium'>Late ins</th>
                  <th className='py-2 pr-3 font-medium'>Early outs</th>
                  <th className='py-2 pr-3 font-medium'>Marked by HR</th>
                  <th className='py-2 font-medium'></th>
                </tr>
              </thead>
              <tbody>
                {orgData.map((t) => (
                  <tr key={t.employee.id} className='border-b border-slate-100'>
                    <td className='sticky left-0 z-10 bg-white py-2 pr-3'>
                      {t.employee.name}
                      <span className='ml-1 font-mono text-xs text-slate-500'>
                        {t.employee.employeeCode}
                      </span>
                    </td>
                    <td className='py-2 pr-3'>{t.summary.present}</td>
                    <td className='py-2 pr-3'>{t.summary.absent}</td>
                    <td className='py-2 pr-3'>{t.summary.leave}</td>
                    <td className='py-2 pr-3'>{t.summary.wfh}</td>
                    <td className={`py-2 pr-3 ${t.summary.lateIns > 0 ? 'text-red-600' : ''}`}>
                      {t.summary.lateIns}
                    </td>
                    <td className={`py-2 pr-3 ${t.summary.earlyOuts > 0 ? 'text-red-600' : ''}`}>
                      {t.summary.earlyOuts}
                    </td>
                    <td
                      className='py-2 pr-3'
                      title='Days HR marked by hand, hover the day in the calendar for the reason'
                    >
                      {t.summary.regularized}
                    </td>
                    <td className='py-2'>
                      <LinkButton
                        onClick={() =>
                          setExpandedId(expandedId === t.employee.id ? null : t.employee.id)
                        }
                        className='text-xs hover:underline'
                      >
                        {expandedId === t.employee.id ? 'Hide' : 'Calendar'}
                      </LinkButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {expandedId && orgData && (
          <div className='mt-4 border-t border-slate-100 pt-4'>
            <h3 className='mb-3 text-sm font-semibold text-slate-700'>
              {orgData.find((t) => t.employee.id === expandedId)?.employee.name}, {month}
            </h3>
            <MonthCalendar days={orgData.find((t) => t.employee.id === expandedId)?.days ?? []} />
          </div>
        )}
      </div>

      <div className='rounded-xl border border-slate-200 bg-white p-5'>
        <h2 className='mb-3 text-sm font-semibold text-slate-700'>Mark attendance</h2>
        <p className='mb-3 text-xs text-slate-500'>
          For days someone worked but didn’t punch, recorded as regularized and marked on their
          calendar with your name and the reason. The employee and their manager get a notification.
          A single-day approved leave on that date is revoked and its balance refunded.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitMark();
          }}
          className='flex flex-wrap items-end gap-2'
        >
          <SelectField
            aria-label='Employee'
            required
            value={markEmployee}
            onChange={(e) => setMarkEmployee(e.target.value)}
          >
            <option value=''>Select employee…</option>
            {(orgData ?? []).map((t) => (
              <option key={t.employee.id} value={t.employee.id}>
                {t.employee.name}, {t.employee.employeeCode}
              </option>
            ))}
          </SelectField>
          <InputField
            aria-label='Date'
            type='date'
            required
            value={markDate}
            onChange={(e) => setMarkDate(e.target.value)}
          />
          <InputField
            aria-label='Check-in time'
            type='time'
            required
            value={markIn}
            onChange={(e) => setMarkIn(e.target.value)}
          />
          <InputField
            aria-label='Check-out time'
            type='time'
            required
            value={markOut}
            onChange={(e) => setMarkOut(e.target.value)}
          />
          <InputField
            aria-label='Reason'
            required
            minLength={3}
            maxLength={500}
            placeholder='Reason (e.g. forgot to punch, phone died)'
            value={markReason}
            onChange={(e) => setMarkReason(e.target.value)}
            className='min-w-64 flex-1'
          />
          <PrimaryButton type='submit' loading={isMarking} loadingLabel='Marking…'>
            Mark
          </PrimaryButton>
        </form>
        {hrMarkError && <p className='mt-2 text-sm text-red-600'>{apiErrorMessage(hrMarkError)}</p>}
      </div>

      <div className='rounded-xl border border-slate-200 bg-white p-5'>
        <h2 className='text-sm font-semibold text-slate-700'>
          Pending remote-work requests ({(wfhQueue ?? []).length})
        </h2>
        <p className='mb-3 text-xs text-slate-500'>
          For your information, each person&rsquo;s RM approves remote work. They can clock in from
          anywhere while it waits; if the RM declines, those days count as absent.
        </p>
        {wfhQueue && wfhQueue.length === 0 && (
          <p className='text-sm text-slate-500'>Nothing pending.</p>
        )}
        {wfhQueue?.map((w) => (
          <div
            key={w.id}
            className='flex items-center justify-between gap-3 border-b border-slate-100 py-2 text-sm'
          >
            <span>
              <b>{w.employee.name}</b> ·{' '}
              {w.startDate === w.endDate ? w.startDate : `${w.startDate} → ${w.endDate}`}
              {w.reason && <span className='ml-1 text-slate-500'>({w.reason})</span>}
              <span className='ml-2 text-xs text-slate-500'>{wfhSlots(w)}</span>
            </span>
            <span className='text-xs text-slate-500'>Waiting for the RM</span>
          </div>
        ))}
      </div>

      <div className='rounded-xl border border-slate-200 bg-white p-5'>
        <h2 className='mb-3 text-sm font-semibold text-slate-700'>Holidays {year}</h2>
        <form onSubmit={submitHoliday} className='mb-3 flex flex-wrap items-end gap-2'>
          <InputField
            aria-label='Holiday date'
            type='date'
            required
            value={holidayDate}
            onChange={(e) => setHolidayDate(e.target.value)}
          />
          <InputField
            aria-label='Holiday name'
            required
            value={holidayName}
            onChange={(e) => setHolidayName(e.target.value)}
            placeholder='Holiday name'
          />
          <PrimaryButton type='submit' className='px-3' loading={isAddingHoliday}>
            Add holiday
          </PrimaryButton>
        </form>
        {addHolidayError && (
          <p className='mb-2 text-sm text-red-600'>{apiErrorMessage(addHolidayError)}</p>
        )}
        {holidays && holidays.length === 0 && (
          <p className='text-sm text-slate-500'>No holidays recorded for {year}.</p>
        )}
        {holidays?.map((h) => (
          <div
            key={h.id}
            className='flex items-center justify-between border-b border-slate-100 py-2 text-sm'
          >
            <span>
              {h.date}, {h.name}
            </span>
            {confirmingHolidayId === h.id ? (
              <span className='flex items-center gap-2 text-xs whitespace-nowrap'>
                <span className='text-slate-500'>Remove this holiday?</span>
                <DangerButton
                  size='sm'
                  className='px-2'
                  loading={isRemovingHoliday}
                  onClick={() =>
                    removeHoliday(h.id, { onSettled: () => setConfirmingHolidayId(null) })
                  }
                >
                  Yes
                </DangerButton>
                <SubtleLinkButton
                  onClick={() => setConfirmingHolidayId(null)}
                  className='text-xs hover:text-slate-600'
                >
                  Keep it
                </SubtleLinkButton>
              </span>
            ) : (
              <SubtleLinkButton
                disabled={isRemovingHoliday}
                onClick={() => setConfirmingHolidayId(h.id)}
                className='text-xs hover:text-red-600'
              >
                Remove
              </SubtleLinkButton>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AttendancePage;
