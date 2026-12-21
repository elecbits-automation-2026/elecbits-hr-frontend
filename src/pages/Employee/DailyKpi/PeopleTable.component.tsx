import { useState } from 'react';

import type { DailyKpi } from '@typeDefs/services/api/dailyKpi.api.service.type';
import CheckboxField from '@components/Common/Form/CheckboxField.component';
import InputField from '@components/Common/Form/InputField.component';
import {
  attendanceText,
  daysLeftIn,
  has,
  updateText,
  wroteYesterday,
} from '@pages/Employee/DailyKpi/DailyKpi.data';

/** Team / everyone: one row per person, worst first. */
const PeopleTable = ({ data }: { data: DailyKpi }) => {
  const [onlyFlagged, setOnlyFlagged] = useState(false);
  const [search, setSearch] = useState('');
  const rows = data.rows.filter(
    (r) =>
      (!onlyFlagged || r.alerts.length > 0) &&
      `${r.employee.name} ${r.employee.department ?? ''}`
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  const flagged = data.rows.filter((r) => r.alerts.length > 0).length;
  const movedGoals = data.rows.filter((r) => r.goals.moved > 0).length;
  const written = data.rows.filter(
    (r) => r.update.status === 'done' || r.update.status === 'late_approved',
  ).length;
  const present = data.rows.filter((r) =>
    ['present', 'wfh', 'half_day'].includes(r.attendance.status),
  ).length;
  // The working day before: counted over people for whom it WAS a working day.
  const yesterday = data.rows.map((r) => wroteYesterday(r, data.date)).filter((w) => w !== null);
  const wroteY = yesterday.filter(Boolean).length;
  const hoursRows = data.rows.filter((r) => r.recentHours.avg !== null);
  const teamAvg = hoursRows.length
    ? Math.round(
        (hoursRows.reduce((n, r) => n + (r.recentHours.avg as number), 0) / hoursRows.length) * 10,
      ) / 10
    : null;
  const left = daysLeftIn(data);

  if (data.rows.length === 0) {
    return <p className='text-sm text-slate-500'>Nobody to show here.</p>;
  }
  return (
    <div className='space-y-3'>
      <div className='flex flex-wrap items-center gap-4 text-sm text-slate-600'>
        <span>
          <span className='font-semibold text-slate-800'>{present}</span> of {data.rows.length} in
        </span>
        <span>
          <span className='font-semibold text-slate-800'>{written}</span> wrote an update
        </span>
        <span>
          <span className='font-semibold text-slate-800'>{wroteY}</span>
          {yesterday.length > 0 && <> of {yesterday.length}</>} wrote one the day before
        </span>
        <span title='Average of each person’s average hours over the last 7 days'>
          avg <span className='font-semibold text-slate-800'>{teamAvg ?? '-'}</span>
          {teamAvg !== null && 'h'} over 7 days
        </span>
        <span title='People who moved the progress of at least one goal on this day'>
          <span className='font-semibold text-slate-800'>{movedGoals}</span> moved goal progress
        </span>
        <span>
          <span className='font-semibold text-red-700'>{flagged}</span> flagged
        </span>
        <span className='text-slate-500'>
          {data.cycle.name}: {left === null ? 'ended' : `${left} days left`}
        </span>
        <div className='ml-auto flex items-center gap-3'>
          <InputField
            aria-label='Search name or department'
            type='search'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder='Search name or department'
            inputClassName='w-auto py-1.5'
          />
          <CheckboxField
            checked={onlyFlagged}
            onChange={(e) => setOnlyFlagged(e.target.checked)}
            className='items-center gap-1.5'
            label={<span className='text-slate-600'>Only flagged</span>}
          />
        </div>
      </div>
      <div className='overflow-x-auto rounded-xl border border-slate-200 bg-white'>
        <table className='w-full min-w-[56rem] text-left text-sm'>
          <thead className='bg-slate-50 text-xs uppercase text-slate-500'>
            <tr>
              <th className='px-4 py-3'>Person</th>
              <th className='px-4 py-3'>Attendance</th>
              <th className='px-4 py-3'>Update</th>
              <th className='px-4 py-3'>Hours</th>
              <th className='px-4 py-3' title='Average over the last 7 days (days with hours only)'>
                7-day avg
              </th>
              <th className='px-4 py-3'>Last 7 working days</th>
              <th className='px-4 py-3'>Attainment</th>
              <th className='px-4 py-3'>Flags</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr
                key={r.employee.id}
                className={`border-t border-slate-100 align-top ${r.alerts.length > 0 ? 'bg-red-50/40' : ''}`}
              >
                <td className='px-4 py-3'>
                  <p className='font-medium text-slate-800'>{r.employee.name}</p>
                  <p className='text-xs text-slate-500'>
                    {r.employee.department ?? 'No department'}
                  </p>
                </td>
                <td className={`px-4 py-3 ${has(r, 'absent') ? 'text-red-700' : 'text-slate-600'}`}>
                  {attendanceText(r)}
                </td>
                <td
                  className={`px-4 py-3 ${has(r, 'no_update') ? 'text-red-700' : 'text-slate-600'}`}
                >
                  {r.employed ? updateText(r) : 'Before joining'}
                </td>
                <td
                  className={`px-4 py-3 tabular-nums ${has(r, 'short_day') ? 'text-red-700' : 'text-slate-600'}`}
                >
                  {r.attendance.workedHours !== null ? `${r.attendance.workedHours}h` : '-'}
                </td>
                <td className='px-4 py-3 tabular-nums text-slate-600'>
                  {r.recentHours.avg !== null ? `${r.recentHours.avg}h` : '-'}
                </td>
                <td
                  className={`px-4 py-3 tabular-nums ${has(r, 'updates_below_target') ? 'text-red-700' : 'text-slate-600'}`}
                >
                  {r.recentUpdates.done}/{r.recentUpdates.workingDays}
                  <span className='text-xs text-slate-500'>
                    {' '}
                    · target {r.targets.updatesOnTimePct}%
                  </span>
                </td>
                <td className='px-4 py-3'>
                  {r.goals.attainment === null ? (
                    <span className='text-slate-500'>{r.goals.count === 0 ? 'No goals' : '-'}</span>
                  ) : (
                    <div className='w-28'>
                      <div className='flex justify-between text-xs tabular-nums'>
                        <span
                          className={
                            has(r, 'attainment_below_target') ? 'text-red-700' : 'text-slate-700'
                          }
                        >
                          {r.goals.attainment}%
                        </span>
                        <span className='text-slate-500'>target {r.targets.attainmentPct}%</span>
                      </div>
                      <div className='relative mt-1 h-1.5 rounded-full bg-slate-100'>
                        <div
                          className='h-full rounded-full bg-[var(--series-1)]'
                          style={{ width: `${Math.min(100, r.goals.attainment)}%` }}
                        />
                        <div
                          className='absolute -top-0.5 h-2.5 w-0.5 bg-slate-500'
                          style={{ left: `${r.targets.attainmentPct}%` }}
                          title={`Target ${r.targets.attainmentPct}%`}
                        />
                      </div>
                    </div>
                  )}
                </td>
                <td className='px-4 py-3 text-xs'>
                  {r.alerts.length === 0 ? (
                    <span className='text-emerald-700'>✓ clean</span>
                  ) : (
                    <ul className='space-y-0.5 text-red-700'>
                      {r.alerts.map((a) => (
                        <li key={a.code}>⚠ {a.title}</li>
                      ))}
                    </ul>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} className='px-4 py-6 text-center text-slate-500'>
                  Nobody matches.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PeopleTable;
