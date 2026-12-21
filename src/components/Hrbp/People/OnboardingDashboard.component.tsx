import { useMemo, useState } from 'react';

import type { OnboardingSummary } from '@typeDefs/services/api/onboardingDetails.api.service.type';
import { PERMISSIONS } from '@constants/Common/auth/permissions.generated';
import { holds } from '@utils/sections';
import { SecondaryButton, TabButton } from '@components/Common/Buttons/Buttons.component';
import InputField from '@components/Common/Form/InputField.component';
import { TableSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import QueryError from '@components/Common/Utilities/QueryError.component';
import OnboardingDetailsModal from '@components/Hrbp/People/OnboardingDetailsModal.component';
import type { Show } from '@typeDefs/components/Hrbp/People/OnboardingDashboard.component.type';
import { useOnboardingDetailsList } from '@hooks/Hrbp/People/query/useOnboardingDetailsList.hook';
import { useMe } from '@hooks/Common/Navigation/query/useMe.hook';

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
  const { me } = useMe(null);
  const { onboardingList, isLoadingOnboardingList, onboardingListError } =
    useOnboardingDetailsList();
  const [show, setShow] = useState<Show>('pending');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<OnboardingSummary | null>(null);
  const canEdit = !!me && holds(me, PERMISSIONS.ONBOARDING_DETAILS.UPDATE);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return (onboardingList ?? []).filter(
      (r) =>
        (show === 'all' || (show === 'onboarded') === r.onboarded) &&
        (!q || r.name.toLowerCase().includes(q) || r.employeeCode.toLowerCase().includes(q)),
    );
  }, [onboardingList, show, search]);

  if (isLoadingOnboardingList) return <TableSkeleton columns={7} label='Loading onboarding' />;
  if (onboardingListError) return <QueryError error={onboardingListError} />;

  const pending = (onboardingList ?? []).filter((r) => !r.onboarded).length;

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
            <TabButton
              key={key}
              active={show === key}
              onClick={() => setShow(key)}
              className={`rounded-none px-3 py-1.5 font-normal ${
                show === key ? '' : 'bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {label}
            </TabButton>
          ))}
        </div>
        <InputField
          type='search'
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder='Search name or code'
          aria-label='Search people'
          className='w-56'
          inputClassName='py-1.5'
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
                    <SecondaryButton
                      size='sm'
                      onClick={() => setOpen(r)}
                      className='text-slate-700'
                    >
                      {canEdit ? 'Manage' : 'View'}
                    </SecondaryButton>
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
