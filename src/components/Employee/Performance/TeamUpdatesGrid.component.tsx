import { RowButton } from '@components/Common/Buttons/Buttons.component';
import { GRID_LABEL } from '@constants/Employee/performance.constants';
import { gridColour } from '@components/Employee/Performance/performance.helpers';
import type { TeamUpdatesGridProps } from '@typeDefs/components/Employee/Performance/Performance.component.type';

/**
 * The manager's sheet: one row per person, one cell per day (last 7 days),
 * coloured like the person's own strip. A cell with an entry opens that
 * day's update; the name opens their last five.
 */
const TeamUpdatesGrid = ({ rows, onPerson, onDay }: TeamUpdatesGridProps) => {
  const dates = rows[0]?.strip.map((d) => d.date) ?? [];
  return (
    <div className='mt-3 overflow-x-auto'>
      <table className='w-full min-w-[36rem] text-left text-sm'>
        <thead className='text-xs text-slate-500'>
          <tr>
            <th className='py-1 pr-3 font-medium'>Person</th>
            {dates.map((d) => (
              <th key={d} className='px-1 py-1 text-center font-medium'>
                {new Date(`${d}T00:00:00`).toLocaleDateString([], { weekday: 'short' })}
                <div className='font-mono text-xs'>{d.slice(8)}</div>
              </th>
            ))}
            <th className='py-1 pl-3 font-medium'>Missed this month</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.employee.id} className='border-t border-slate-100'>
              <td className='py-1.5 pr-3'>
                <RowButton
                  onClick={() => onPerson(r.employee)}
                  className='whitespace-normal text-left font-medium text-slate-700 hover:text-brand-600 hover:underline'
                >
                  {r.employee.name}
                </RowButton>
              </td>
              {r.strip.map((d) => {
                const u = r.updates.find((x) => x.date === d.date);
                return (
                  <td key={d.date} className='px-1 py-1.5 text-center'>
                    <RowButton
                      disabled={!u}
                      onClick={() => u && onDay(r.employee, u)}
                      title={`${d.date}, ${GRID_LABEL[d.status]}${u && u.score !== null ? ` · score ${u.score}` : ''}${u ? ', click to read' : ''}`}
                      className={`h-6 w-6 rounded disabled:cursor-default disabled:opacity-100 ${gridColour(d.status)} ${u ? 'cursor-pointer ring-brand-400 hover:ring-2' : 'cursor-default'}`}
                    >
                      <span className='sr-only'>{GRID_LABEL[d.status]}</span>
                    </RowButton>
                  </td>
                );
              })}
              <td className='py-1.5 pl-3'>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    r.overAllowance ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {r.missesThisMonth}
                  {r.overAllowance ? ', over allowance' : ''}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className='mt-2 text-xs text-slate-500'>
        Green = written · red = missed · amber = due today or waiting for you · blue = leave. Hover
        a day for its status; click a filled one to read it.
      </p>
    </div>
  );
};

export default TeamUpdatesGrid;
