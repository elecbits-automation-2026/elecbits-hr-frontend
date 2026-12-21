import { LinkButton, RowButton } from '@components/Common/Buttons/Buttons.component';
import TeamUpdatesGrid from '@components/Employee/Performance/TeamUpdatesGrid.component';
import { scoreTone } from '@components/Employee/Performance/performance.helpers';
import type { TeamUpdatesCardProps } from '@typeDefs/components/Employee/Performance/Performance.component.type';

/** RM: the team's update sheet (read-only), as a grid and as a list of notes. */
const TeamUpdatesCard = ({ rows, onPeek, onDay, onReact }: TeamUpdatesCardProps) => (
  <div className='rounded-xl border border-slate-200 bg-white p-5'>
    <h2 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>
      Your people, updates this week
    </h2>
    <TeamUpdatesGrid
      rows={rows}
      onPerson={(p) => onPeek({ id: p.id, name: p.name })}
      onDay={onDay}
    />
    <details className='mt-4'>
      <summary className='cursor-pointer text-xs text-slate-500 hover:text-slate-700'>
        Show the notes as a list
      </summary>
      <div className='mt-3 space-y-4'>
        {rows
          .filter((r) => r.updates.length > 0 || r.missesThisMonth > 0)
          .map((r) => (
            <div key={r.employee.id}>
              <RowButton
                onClick={() => onPeek({ id: r.employee.id, name: r.employee.name })}
                title={`Last 5 work updates from ${r.employee.name}`}
                className='whitespace-normal text-left font-medium text-slate-700 hover:text-brand-600 hover:underline'
              >
                {r.employee.name}
              </RowButton>
              <span
                className={`ml-2 rounded-full px-2 py-0.5 text-xs ${
                  r.overAllowance ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-500'
                }`}
              >
                {r.missesThisMonth} missed this month
                {r.overAllowance ? ', over allowance' : ''}
              </span>
              <div className='mt-1 space-y-1.5'>
                {r.updates.map((u) => (
                  <div key={u.id} className='text-sm'>
                    <span className='font-mono text-xs text-slate-500'>{u.date}</span>
                    {u.score !== null && (
                      <span
                        className={`ml-2 rounded-full px-1.5 py-0.5 text-xs font-semibold ${scoreTone(u.score)}`}
                      >
                        {u.score}
                      </span>
                    )}
                    <LinkButton
                      onClick={() => onReact({ id: r.employee.id, name: r.employee.name }, u.date)}
                      className='ml-2 text-xs hover:text-brand-600 hover:underline'
                    >
                      React
                    </LinkButton>
                    <p className='mt-0.5 text-slate-600'>{u.note}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}
      </div>
    </details>
  </div>
);

export default TeamUpdatesCard;
