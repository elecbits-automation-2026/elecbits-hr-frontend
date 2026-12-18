import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

import type { OnboardingSummary } from '@app-types/api.types';
import { PERMISSIONS } from '@constants/Common/auth/permissions.generated';
import { meApi } from '@services/api/me.api';
import { onboardingDetailsApi } from '@services/api/onboardingDetails.api';
import { holds } from '@utils/sections';
import QueryError from '@components/Common/Utilities/QueryError.component';
import OnboardingDetailsModal from '@components/Hrbp/People/OnboardingDetailsModal.component';

type Show = 'pending' | 'onboarded' | 'all';

const DOCS: Array<{ field: 'photoId' | 'companyDoc' | 'teamDoc' | 'trainingDoc'; short: string }> =
  [
    { field: 'photoId', short: 'Photo ID' },
    { field: 'companyDoc', short: 'Company' },
    { field: 'teamDoc', short: 'Team' },
    { field: 'trainingDoc', short: 'Training' },
  ];

const Chip = ({ on, children }: { on: boolean; children: React.ReactNode }) => (
  <span
    className={`rounded px-1.5 py-0.5 text-[11px] ${
      on ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-400'
    }`}
  >
    {children}
  </span>
);

/**
 * HR's onboarding dashboard (People → Onboarding): everyone still here, with
 * their buddy, kit, documents and whether onboarding is done. "Manage" opens
 * the same editor the person sees on their own profile.
 */
const OnboardingDashboard = () => {
  const me = useQuery({ queryKey: ['me'], queryFn: meApi.get });
  const list = useQuery({
    queryKey: ['onboarding-details-list'],
    queryFn: onboardingDetailsApi.list,
  });
  const [show, setShow] = useState<Show>('pending');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<OnboardingSummary | null>(null);
  const canEdit = !!me.data && holds(me.data, PERMISSIONS.ONBOARDING_DETAILS.UPDATE);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (list.data ?? []).filter(
      (r) =>
        (show === 'all' || (show === 'onboarded') === r.onboarded) &&
        (!q || r.name.toLowerCase().includes(q) || r.employeeCode.toLowerCase().includes(q)),
    );
  }, [list.data, show, search]);

  if (list.isLoading) return <p className='text-sm text-slate-500'>Loading…</p>;
  if (list.error) return <QueryError error={list.error} />;

  const pending = (list.data ?? []).filter((r) => !r.onboarded).length;

  return (
    <div className='space-y-3'>
      <div className='flex flex-wrap items-center gap-3'>
        <div className='flex overflow-hidden rounded-md border border-slate-300 text-sm'>
          {(
            [
              ['pending', `In progress (${pending})`],
              ['onboarded', 'Onboarded'],
              ['all', 'Everyone'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type='button'
              onClick={() => setShow(key)}
              className={`px-3 py-1.5 ${
                show === key
                  ? 'bg-brand-600 text-white'
                  : 'bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          type='search'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder='Search name or code'
          aria-label='Search people'
          className='w-56 rounded-md border border-slate-300 px-3 py-1.5 text-sm'
        />
      </div>

      {rows.length === 0 ? (
        <p className='rounded-md border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500'>
          {show === 'pending' ? 'Everyone is onboarded.' : 'No one to show.'}
        </p>
      ) : (
        <div className='overflow-x-auto rounded-lg border border-slate-200 bg-white'>
          <table className='min-w-full text-sm'>
            <thead className='bg-slate-50 text-left text-xs text-slate-500'>
              <tr>
                <th className='px-3 py-2 font-medium'>Person</th>
                <th className='px-3 py-2 font-medium'>Joined</th>
                <th className='px-3 py-2 font-medium'>Buddy</th>
                <th className='px-3 py-2 font-medium'>Kit</th>
                <th className='px-3 py-2 font-medium'>Documents</th>
                <th className='px-3 py-2 font-medium'>Status</th>
                <th className='px-3 py-2' />
              </tr>
            </thead>
            <tbody className='divide-y divide-slate-100'>
              {rows.map((r) => (
                <tr key={r.employeeId}>
                  <td className='px-3 py-2'>
                    <p className='font-medium text-slate-800'>{r.name}</p>
                    <p className='text-xs text-slate-500'>{r.employeeCode}</p>
                  </td>
                  <td className='px-3 py-2 text-slate-600'>{r.dateOfJoining ?? '-'}</td>
                  <td className='px-3 py-2 text-slate-600'>{r.onboardingBuddy?.name ?? '-'}</td>
                  <td className='px-3 py-2'>
                    <Chip on={r.kitStatus}>{r.kitStatus ? 'Received' : 'Pending'}</Chip>
                  </td>
                  <td className='px-3 py-2'>
                    <div className='flex flex-wrap gap-1'>
                      {DOCS.map((d) => (
                        <Chip key={d.field} on={r[d.field]}>
                          {d.short}
                        </Chip>
                      ))}
                    </div>
                  </td>
                  <td className='px-3 py-2'>
                    <Chip on={r.onboarded}>{r.onboarded ? 'Onboarded' : 'In progress'}</Chip>
                  </td>
                  <td className='px-3 py-2 text-right'>
                    <button
                      type='button'
                      onClick={() => setOpen(r)}
                      className='rounded-md border border-slate-300 px-3 py-1 text-xs text-slate-700 hover:bg-slate-50'
                    >
                      {canEdit ? 'Manage' : 'View'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {open && (
        <OnboardingDetailsModal
          employeeId={open.employeeId}
          name={open.name}
          canEdit={canEdit}
          onClose={() => setOpen(null)}
        />
      )}
    </div>
  );
};

export default OnboardingDashboard;
