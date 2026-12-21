import {
  LinkButton,
  RowButton,
  SubtleLinkButton,
} from '@components/Common/Buttons/Buttons.component';
import type { TeamGoalsTableProps } from '@typeDefs/components/Employee/Performance/Performance.component.type';

/** RM: the team's goal sheet, one row per report, with edit and add actions. */
const TeamGoalsTable = ({ rows, onPeek, onManage, onAddGoal }: TeamGoalsTableProps) => (
  <div className='rounded-xl border border-slate-200 bg-white p-5'>
    <h2 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>
      Your people, goals
    </h2>
    <div className='overflow-x-auto'>
      <table className='mt-3 min-w-full text-sm'>
        <thead>
          <tr className='text-left text-xs uppercase tracking-wide text-slate-500'>
            <th className='py-2 pr-4'>Person</th>
            <th className='py-2 pr-4'>Goals</th>
            <th className='py-2 pr-4'>Attainment</th>
            <th className='py-2 pr-4'>At risk</th>
            <th className='py-2'></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.employee.id} className='border-t border-slate-100'>
              <td className='py-2.5 pr-4 font-medium text-slate-700'>
                <RowButton
                  onClick={() => onPeek({ id: r.employee.id, name: r.employee.name })}
                  title={`Last 5 work updates from ${r.employee.name}`}
                  className='whitespace-normal text-left hover:text-brand-600 hover:underline'
                >
                  {r.employee.name}
                </RowButton>
              </td>
              <td className='py-2.5 pr-4 text-slate-600'>
                {r.goalCount === 0 ? (
                  <span className='rounded-full bg-amber-50 px-2 py-0.5 text-xs text-amber-700'>
                    none set
                  </span>
                ) : (
                  r.goalCount
                )}
              </td>
              <td className='py-2.5 pr-4 tabular-nums text-slate-600'>
                {r.attainment === null ? '-' : `${r.attainment}%`}
              </td>
              <td className='py-2.5 pr-4'>
                {r.atRisk > 0 ? (
                  <span className='rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700'>
                    {r.atRisk}
                  </span>
                ) : (
                  <span className='text-xs text-slate-500'>0</span>
                )}
              </td>
              <td className='space-x-3 whitespace-nowrap py-2.5 text-right'>
                {r.goalCount > 0 && (
                  <SubtleLinkButton
                    onClick={() => onManage({ id: r.employee.id, name: r.employee.name })}
                    className='text-xs hover:text-brand-600 hover:underline'
                  >
                    Edit goals
                  </SubtleLinkButton>
                )}
                <LinkButton
                  onClick={() => onAddGoal(r.employee)}
                  className='text-xs hover:text-brand-600 hover:underline'
                >
                  Add goal
                </LinkButton>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </div>
);

export default TeamGoalsTable;
