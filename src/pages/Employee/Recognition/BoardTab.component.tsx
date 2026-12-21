import type { BoardTabProps } from '@typeDefs/pages/Employee/Recognition/Recognition.page.type';
import CitationCard from '@pages/Employee/Recognition/CitationCard.component';
import { RowButton } from '@components/Common/Buttons/Buttons.component';
import { inr } from '@constants/Employee/recognition.constants';

/** The board: ranking by awards received, then the recent citations. */
const BoardTab = ({ board, openerFor }: BoardTabProps) => {
  if (board.ranking.length === 0) {
    return (
      <p className='text-sm text-slate-500'>
        Nothing on the board yet, a month at zero is a month nobody wrote it up.
      </p>
    );
  }
  return (
    <div className='space-y-4'>
      <p className='text-sm text-slate-500'>
        <span className='font-semibold text-slate-800'>
          {board.ranking.reduce((n, r) => n + r.count, 0)}
        </span>{' '}
        in total, across {board.ranking.length} {board.ranking.length === 1 ? 'person' : 'people'}
        <span className='text-xs text-slate-500'> (a team award counts once per person)</span>
      </p>
      <div className='overflow-x-auto'>
        <table className='min-w-full text-sm'>
          <thead>
            <tr className='text-left text-xs uppercase tracking-wide text-slate-500'>
              <th className='py-2 pr-4'>#</th>
              <th className='py-2 pr-4'>Person</th>
              <th className='py-2 pr-4'>Awards</th>
              <th className='py-2'>Value</th>
            </tr>
          </thead>
          <tbody>
            {board.ranking.map((r, i) => {
              const open = openerFor(r.employee.id);
              return (
                <tr key={r.employee.id} className='border-t border-slate-100'>
                  <td className='py-2 pr-4 text-slate-500'>{i + 1}</td>
                  <td className='py-2 pr-4 font-medium text-slate-700'>
                    {open ? (
                      <RowButton
                        onClick={open}
                        title={`Open ${r.employee.name}'s sheet`}
                        className='hover:text-brand-600 hover:underline'
                      >
                        {r.employee.name}
                      </RowButton>
                    ) : (
                      r.employee.name
                    )}
                  </td>
                  <td className='py-2 pr-4 text-slate-600'>
                    <span className='mr-2'>{r.count}</span>
                    {Object.entries(r.byType).map(([key, n]) => (
                      <span
                        key={key}
                        className='mr-1 inline-block rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-700'
                      >
                        {board.typeNames[key] ?? key}
                        {n > 1 ? ` ×${n}` : ''}
                      </span>
                    ))}
                  </td>
                  <td className='py-2 text-slate-600'>{inr(r.totalInr)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div>
        <h2 className='mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500'>
          Recent citations
        </h2>
        <div className='space-y-2'>
          {board.recent.map((r) => (
            <CitationCard key={r.id} r={r} onName={openerFor(r.employee.id)} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default BoardTab;
