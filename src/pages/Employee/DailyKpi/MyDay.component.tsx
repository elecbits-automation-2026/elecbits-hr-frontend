import type { DailyKpi } from '@typeDefs/services/api/dailyKpi.api.service.type';
import { RowButton } from '@components/Common/Buttons/Buttons.component';
import KpiTile from '@pages/Employee/DailyKpi/KpiTile.component';
import {
  STRIP,
  attendanceText,
  daysLeftIn,
  has,
  longDate,
  time,
  updateText,
} from '@pages/Employee/DailyKpi/DailyKpi.data';

/** Your own day: the alert banner, the 7-day strip and seven tiles. */
const MyDay = ({
  data,
  today,
  onPick,
}: {
  data: DailyKpi;
  today: string;
  onPick: (date: string) => void;
}) => {
  const r = data.rows[0];
  if (!r) return null;
  const isToday = data.date === today;
  const pct = r.recentUpdates.workingDays
    ? Math.round((r.recentUpdates.done / r.recentUpdates.workingDays) * 100)
    : null;
  const left = daysLeftIn(data);
  return (
    <div className='space-y-4'>
      <p className='flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600'>
        <span>
          {data.cycle.name}:{' '}
          <span className='font-semibold text-slate-800'>
            {left === null ? 'ended' : left === 0 ? 'last day' : `${left} days left`}
          </span>
        </span>
        <span>
          Last 7 days:{' '}
          <span className='font-semibold text-slate-800'>
            {r.recentHours.avg === null ? '-' : `${r.recentHours.avg}h a day`}
          </span>
          {r.recentHours.days > 0 && (
            <span className='text-xs text-slate-500'> (over {r.recentHours.days} days)</span>
          )}
        </span>
      </p>
      {!r.employed ? (
        <p className='rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500'>
          This day is before your joining date, nothing to judge.
        </p>
      ) : r.alerts.length > 0 ? (
        <div className='rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800'>
          <p className='font-semibold'>
            ⚠ {r.alerts.length} {r.alerts.length === 1 ? 'thing needs' : 'things need'} attention
          </p>
          <ul className='mt-1 list-disc pl-5'>
            {r.alerts.map((a) => (
              <li key={a.code}>{a.title}</li>
            ))}
          </ul>
        </div>
      ) : (
        <p className='rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800'>
          ✓ Nothing flagged, the record is clean
          {isToday ? ' so far (the day isn’t over yet).' : '.'}
        </p>
      )}

      <div className='flex flex-wrap gap-2'>
        {r.strip.map((d) => {
          const s = STRIP[d.status];
          return (
            <RowButton
              key={d.date}
              onClick={() => onPick(d.date)}
              title={`${longDate(d.date)}: ${s.label}`}
              className={`flex w-16 flex-col items-center gap-0 rounded-lg border px-2 py-1.5 text-xs ${s.className} ${
                d.date === data.date ? 'ring-2 ring-brand-500' : ''
              }`}
            >
              <span>
                {new Date(`${d.date}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short' })}
              </span>
              <span className='text-base font-semibold'>{s.mark}</span>
              <span className='text-xs'>{Number(d.date.slice(8))}</span>
            </RowButton>
          );
        })}
      </div>

      <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
        <KpiTile label='Work update' value={updateText(r)} bad={has(r, 'no_update')} />
        <KpiTile
          label='Attendance'
          value={attendanceText(r)}
          note={
            r.attendance.checkInAt
              ? `${time(r.attendance.checkInAt)} → ${time(r.attendance.checkOutAt)}${r.attendance.remote ? ' · remote' : ''}`
              : undefined
          }
          bad={has(r, 'absent')}
        />
        <KpiTile
          label='Hours'
          value={r.attendance.workedHours !== null ? `${r.attendance.workedHours}h` : '-'}
          note={`Short day under ${data.shortDayBelowHours}h`}
          bad={has(r, 'short_day')}
        />
        <KpiTile
          label='Goals at risk'
          value={r.goals.count === 0 ? 'No goals yet' : `${r.goals.atRisk} of ${r.goals.count}`}
          note='Under 40% with under 30 days to go'
          bad={has(r, 'goals_at_risk')}
        />
        <KpiTile
          label='Goal attainment'
          value={r.goals.attainment === null ? '-' : `${r.goals.attainment}%`}
          note={`Target ${r.targets.attainmentPct}% from mid-quarter · ${data.cycle.name}`}
          bad={has(r, 'attainment_below_target')}
        />
        <KpiTile
          label='Goal progress moved'
          value={
            r.goals.count === 0
              ? 'No goals yet'
              : `${r.goals.moved} ${r.goals.moved === 1 ? 'goal' : 'goals'}`
          }
          note='Goals you moved the progress of on this day'
        />
        <KpiTile
          label='Updates, last 7 working days'
          value={`${r.recentUpdates.done} of ${r.recentUpdates.workingDays}`}
          note={`${pct === null ? 'No working days yet' : `${pct}%`} · target ${r.targets.updatesOnTimePct}%`}
          bad={has(r, 'updates_below_target')}
        />
      </div>
      {r.targets.kpi && (
        <p className='text-sm text-slate-600'>
          <span className='font-medium text-slate-700'>
            {r.employee.department} is measured on:
          </span>{' '}
          {r.targets.kpi}
        </p>
      )}
    </div>
  );
};

export default MyDay;
