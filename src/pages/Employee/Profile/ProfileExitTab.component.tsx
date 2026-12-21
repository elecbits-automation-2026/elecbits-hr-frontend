import { Link } from 'react-router-dom';

import type { MyExit } from '@typeDefs/services/api/me.api.service.type';
import { RESIGNATION_ROUTE } from '@constants/Common/navigation/routes.constants';
import { DetailSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import ProfileFact from '@pages/Employee/Profile/ProfileFact.component';
import ProfileGrid from '@pages/Employee/Profile/ProfileGrid.component';
import { apiErrorMessage } from '@utils/apiError';

/** Exit: the caller's exit on record, with a way to resign when there is none. */
const ProfileExitTab = ({
  exit,
  isLoading,
  error,
}: {
  exit: MyExit | null | undefined;
  isLoading: boolean;
  error: Error | null;
}) => (
  <div className='space-y-3'>
    {isLoading && <DetailSkeleton fields={6} label='Loading exit details' />}
    {error && <p className='text-sm text-red-600'>{apiErrorMessage(error)}</p>}
    {exit === null && (
      <p className='text-sm text-slate-500'>
        No exit on record.{' '}
        <Link to={RESIGNATION_ROUTE} className='text-brand-600 hover:underline'>
          Resign →
        </Link>
      </p>
    )}
    {exit && (
      <>
        <ProfileGrid>
          <ProfileFact
            label='Type'
            value={exit.kind === 'resignation' ? 'Resignation' : 'Termination'}
          />
          <ProfileFact label='Status' value={exit.status} />
          <ProfileFact label='Notice from' value={exit.noticeStartOn} />
          <ProfileFact label='Last working day' value={exit.lastWorkingDay} />
          <ProfileFact label='Exit interview' value={exit.interviewAt ? 'Filled' : 'Not yet'} />
          <ProfileFact label='Full & final' value={exit.settledAt ? 'Settled' : 'Not yet'} />
        </ProfileGrid>
        <p className='text-sm text-slate-500'>
          Details, clearances and the exit interview are on the{' '}
          <Link to={RESIGNATION_ROUTE} className='text-brand-600 hover:underline'>
            Resignation page
          </Link>
          .
        </p>
      </>
    )}
  </div>
);

export default ProfileExitTab;
