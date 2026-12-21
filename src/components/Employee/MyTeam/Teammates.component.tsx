import { useQuery } from '@tanstack/react-query';

import type { TeamPerson } from '@app-types/api.types';
import QueryError from '@components/Common/Utilities/QueryError.component';
import { meApi } from '@services/api/me.api';

const PersonCard = ({ person }: { person: TeamPerson }) => (
  <div className='rounded-xl border border-slate-200 bg-white p-4 text-sm'>
    <div className='font-medium text-slate-800'>{person.name}</div>
    <div className='text-xs text-slate-500'>{person.employeeCode}</div>
    <div className='mt-2 text-slate-600'>
      {[person.designation, person.department].filter(Boolean).join(' · ') || '-'}
    </div>
    {person.location && <div className='text-xs text-slate-500'>{person.location}</div>}
    <div className='mt-2 select-all break-all text-xs text-slate-500'>{person.email}</div>
  </div>
);

/** My team for everyone, view only: who I report to, and who else reports to them. */
const Teammates = () => {
  const team = useQuery({ queryKey: ['my-teammates'], queryFn: meApi.myTeam });

  if (team.isLoading) return <p className='text-sm text-slate-500'>Loading…</p>;
  if (team.error) return <QueryError error={team.error} />;
  if (!team.data) return null;
  const { manager, teammates } = team.data;

  if (!manager) {
    return (
      <p className='rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500'>
        You don&apos;t have a reporting manager listed. If that looks wrong, please ask HR.
      </p>
    );
  }
  return (
    <div className='space-y-6'>
      <section className='space-y-2'>
        <h2 className='text-sm font-semibold text-slate-800'>My reporting manager</h2>
        <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
          <PersonCard person={manager} />
        </div>
      </section>
      <section className='space-y-2'>
        <h2 className='text-sm font-semibold text-slate-800'>
          My teammates{teammates.length > 0 && ` (${teammates.length})`}
        </h2>
        {teammates.length === 0 ? (
          <p className='text-sm text-slate-500'>Nobody else reports to {manager.name} right now.</p>
        ) : (
          <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {teammates.map((p) => (
              <PersonCard key={p.id} person={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Teammates;
