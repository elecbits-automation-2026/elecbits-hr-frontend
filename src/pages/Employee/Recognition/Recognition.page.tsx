import { useState } from 'react';

import type { Recognition } from '@typeDefs/services/api/recognitions.api.service.type';
import type { RecognitionTab } from '@typeDefs/pages/Employee/Recognition/Recognition.page.type';
import AwardUsage from '@components/Employee/Recognition/AwardUsage.component';
import FeedbackModal from '@components/Employee/Home/FeedbackModal.component';
import type { FeedbackDraft } from '@typeDefs/components/Employee/Home/FeedbackModal.component.type';
import PersonSheet from '@components/Employee/MyTeam/PersonSheet.component';
import type { SheetPerson } from '@typeDefs/components/Employee/MyTeam/PersonSheet.component.type';
import { PrimaryButton } from '@components/Common/Buttons/Buttons.component';
import PageTabs from '@components/Common/Tabs/PageTabs.component';
import {
  CardSkeleton,
  ListSkeleton,
  TableSkeleton,
} from '@components/Common/Skeletons/Skeletons.component';
import ApprovalsTab from '@pages/Employee/Recognition/ApprovalsTab.component';
import BoardTab from '@pages/Employee/Recognition/BoardTab.component';
import CitationCard from '@pages/Employee/Recognition/CitationCard.component';
import DeclineModal from '@pages/Employee/Recognition/DeclineModal.component';
import MyAwardsTab from '@pages/Employee/Recognition/MyAwardsTab.component';
import NominateModal from '@pages/Employee/Recognition/NominateModal.component';
import { useDecideRecognition } from '@hooks/Employee/Recognition/mutation/useDecideRecognition.hook';
import { useEmployees } from '@hooks/Employee/Recognition/query/useEmployees.hook';
import { useMe } from '@hooks/Common/Navigation/query/useMe.hook';
import { useMyRecognitions } from '@hooks/Employee/Recognition/query/useMyRecognitions.hook';
import { useMyTeam } from '@hooks/Employee/Recognition/query/useMyTeam.hook';
import { useOrgAttendance } from '@hooks/Employee/Recognition/query/useOrgAttendance.hook';
import { usePendingRecognitions } from '@hooks/Employee/Recognition/query/usePendingRecognitions.hook';
import { useRecognitionBoard } from '@hooks/Employee/Recognition/query/useRecognitionBoard.hook';
import { useRecognitionCatalog } from '@hooks/Employee/Recognition/query/useRecognitionCatalog.hook';
import { useRecognitionDirectory } from '@hooks/Employee/Recognition/query/useRecognitionDirectory.hook';
import { useSentRecognitions } from '@hooks/Employee/Recognition/query/useSentRecognitions.hook';
import { useTeamAttendance } from '@hooks/Employee/Recognition/query/useTeamAttendance.hook';
import { apiErrorMessage } from '@utils/apiError';
import { holds, tabsFor } from '@utils/sections';
import { PERMISSIONS } from '@constants/Common/auth/permissions.generated';

const currentMonth = () => new Date().toLocaleDateString('en-CA').slice(0, 7);

/**
 * R&R: the board, own awards, the nominations a manager sent, and HR's
 * approval queue (HR gives the final approval on every nomination).
 */
const RecognitionPage = () => {
  const month = currentMonth();
  const [tab, setTab] = useState<RecognitionTab>('board');
  const [nominating, setNominating] = useState(false);
  const [declining, setDeclining] = useState<Recognition | null>(null);
  const [declineReason, setDeclineReason] = useState('');
  const [person, setPerson] = useState<SheetPerson | null>(null);
  const [noteDraft, setNoteDraft] = useState<FeedbackDraft | null>(null);

  const { board, isLoadingBoard, boardError } = useRecognitionBoard(
    tab === 'board' || tab === 'usage',
  );
  const { myAwards, isLoadingMyAwards } = useMyRecognitions(tab === 'mine');
  // The award catalogue, for the empty "My awards" screen, open to everyone.
  const { catalog } = useRecognitionCatalog(tab === 'mine' && myAwards?.length === 0);
  const { sentNominations, isLoadingSentNominations } = useSentRecognitions(tab === 'sent');
  const { pendingNominations, isLoadingPendingNominations } = usePendingRecognitions();
  // Only managers (and HR, for the top people) have anyone to nominate.
  const { nominees } = useRecognitionDirectory();
  const canNominate = (nominees?.length ?? 0) > 0;

  // ── Person sheet: a name is only a door when the viewer can actually read
  // the sheet behind it, their own chain (RM), or the whole roster (HR).
  // The server enforces the same gate; this just avoids dead-end clicks.
  const { me } = useMe(null);
  const isHr = me ? holds(me, PERMISSIONS.RECOGNITION.APPROVE) : false;
  const isRm = !!me && holds(me, PERMISSIONS.TEAM.VIEW);
  const { team: myTeam } = useMyTeam(isRm);
  const { employees: roster } = useEmployees(isHr);
  const { teamAttendance } = useTeamAttendance(
    month,
    !!me && holds(me, PERMISSIONS.TEAM_ATTENDANCE.VIEW),
  );
  const { orgAttendance } = useOrgAttendance(month, isHr);

  const sheetFor = (id: string): SheetPerson | null => {
    const emp = (roster ?? []).find((e) => e.id === id);
    if (emp && emp.status !== 'inactive') {
      return {
        id: emp.id,
        name: emp.name,
        employeeCode: emp.employeeCode,
        designation: emp.designationName,
        department: emp.departmentName ?? null,
        status: emp.status,
        dateOfJoining: emp.dateOfJoining,
      };
    }
    const tm = (myTeam ?? []).find((t) => t.id === id);
    if (tm) {
      return {
        id: tm.id,
        name: tm.name,
        employeeCode: tm.employeeCode,
        designation: tm.designation,
        department: tm.department,
        status: tm.status,
        dateOfJoining: tm.dateOfJoining,
      };
    }
    return null;
  };

  /** A click handler when the sheet is openable for this person, else undefined. */
  const openerFor = (id: string): (() => void) | undefined => {
    const sheet = sheetFor(id);
    return sheet ? () => setPerson(sheet) : undefined;
  };

  const daysFor = (id: string) =>
    (orgAttendance ?? teamAttendance ?? []).find((m) => m.employee.id === id)?.days ?? [];

  const { decide, isDeciding, decideError } = useDecideRecognition();
  const closeDecline = {
    onSettled: () => {
      setDeclining(null);
      setDeclineReason('');
    },
  };

  // The tabs the server lists for this person (`me.navigation`): HR's approvals and usage come
  // with the approve permission. My nominations also needs someone to nominate.
  const tabs: Array<{ key: RecognitionTab; label: string }> = tabsFor(me, 'recognition')
    .filter((t) => t.key !== 'sent' || canNominate)
    .map((t) => ({
      key: t.key as RecognitionTab,
      label:
        t.key === 'approvals' && pendingNominations?.length
          ? `${t.label} (${pendingNominations.length})`
          : t.label,
    }));

  return (
    <div className='w-full space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h1 className='text-2xl font-semibold text-slate-800'>Awards</h1>
        {canNominate && (
          <PrimaryButton onClick={() => setNominating(true)} className='px-3 py-1.5'>
            + Nominate
          </PrimaryButton>
        )}
      </div>

      <PageTabs tabs={tabs} active={tab} onChange={setTab} />

      {tab === 'usage' && (
        <>
          {isLoadingBoard && <CardSkeleton label='Loading award usage' />}
          {boardError && <p className='text-sm text-red-600'>{apiErrorMessage(boardError)}</p>}
          {board && <AwardUsage board={board} />}
        </>
      )}

      <div
        className={`rounded-xl border border-slate-200 bg-white p-5 ${tab === 'usage' ? 'hidden' : ''}`}
      >
        {tab === 'board' && (
          <>
            {isLoadingBoard && <TableSkeleton columns={4} label='Loading the board' />}
            {boardError && <p className='text-sm text-red-600'>{apiErrorMessage(boardError)}</p>}
            {board && <BoardTab board={board} openerFor={openerFor} />}
          </>
        )}

        {tab === 'mine' && (
          <MyAwardsTab awards={myAwards} isLoading={isLoadingMyAwards} catalog={catalog} />
        )}

        {tab === 'sent' && (
          <>
            {isLoadingSentNominations && <ListSkeleton label='Loading your nominations' />}
            {sentNominations && sentNominations.length === 0 && (
              <p className='text-sm text-slate-500'>You haven&rsquo;t nominated anyone yet.</p>
            )}
            <div className='space-y-2'>
              {(sentNominations ?? []).map((r) => (
                <CitationCard key={r.id} r={r} showStatus onName={openerFor(r.employee.id)} />
              ))}
            </div>
          </>
        )}

        {tab === 'approvals' && (
          <ApprovalsTab
            pending={pendingNominations}
            isLoading={isLoadingPendingNominations}
            error={decideError}
            isDeciding={isDeciding}
            openerFor={openerFor}
            onApprove={(r) => decide({ id: r.id, decision: 'approve' }, closeDecline)}
            onDecline={setDeclining}
          />
        )}
      </div>

      {nominating && <NominateModal onClose={() => setNominating(false)} />}

      {person && (
        <PersonSheet
          member={person}
          days={daysFor(person.id)}
          onClose={() => setPerson(null)}
          onNote={(m) => {
            setPerson(null);
            setNoteDraft({
              recipient: { id: m.id, name: m.name },
              type: 'appreciation',
              body: `Hi ${m.name.split(' ')[0]}, `,
            });
          }}
        />
      )}
      {noteDraft && <FeedbackModal draft={noteDraft} onClose={() => setNoteDraft(null)} />}

      {declining && (
        <DeclineModal
          nomination={declining}
          reason={declineReason}
          onReasonChange={setDeclineReason}
          isDeciding={isDeciding}
          onBack={() => setDeclining(null)}
          onDecline={(reason) =>
            decide({ id: declining.id, decision: 'decline', reason }, closeDecline)
          }
        />
      )}
    </div>
  );
};

export default RecognitionPage;
