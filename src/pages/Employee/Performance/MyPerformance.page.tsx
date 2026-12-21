import { useCallback, useState } from 'react';

import FeedbackModal from '@components/Employee/Home/FeedbackModal.component';
import type { FeedbackDraft } from '@typeDefs/components/Employee/Home/FeedbackModal.component.type';
import AddGoalModal from '@components/Employee/Performance/AddGoalModal.component';
import DailyUpdateCard from '@components/Employee/Performance/DailyUpdateCard.component';
import LateQueueCard from '@components/Employee/Performance/LateQueueCard.component';
import LateUpdateModal from '@components/Employee/Performance/LateUpdateModal.component';
import ManageGoalsModal from '@components/Employee/Performance/ManageGoalsModal.component';
import MyGoalsCard from '@components/Employee/Performance/MyGoalsCard.component';
import TeamGoalsTable from '@components/Employee/Performance/TeamGoalsTable.component';
import TeamUpdatesCard from '@components/Employee/Performance/TeamUpdatesCard.component';
import UpdateDayModal from '@components/Employee/Performance/UpdateDayModal.component';
import UpdatesPeekModal from '@components/Employee/Performance/UpdatesPeekModal.component';
import { daysLeft, todayStr } from '@components/Employee/Performance/performance.helpers';
import QuarterBoard from '@components/Common/QuarterReports/QuarterBoard.component';
import PageTabs from '@components/Common/Tabs/PageTabs.component';
import QuarterReportCard from '@components/Common/QuarterReports/QuarterReportCard.component';
import { MyPips } from '@components/Common/Pip/PipLists.component';
import { CardListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import QueryError from '@components/Common/Utilities/QueryError.component';
import { EMPTY_GOAL } from '@constants/Employee/performance.constants';
import { useSubmitWorkUpdate } from '@hooks/Employee/Performance/mutation/useSubmitWorkUpdate.hook';
import { useUpdateGoalProgress } from '@hooks/Employee/Performance/mutation/useUpdateGoalProgress.hook';
import { useLateUpdates } from '@hooks/Employee/Performance/query/useLateUpdates.hook';
import { useMe } from '@hooks/Common/Navigation/query/useMe.hook';
import { useMyGoals } from '@hooks/Employee/Performance/query/useMyGoals.hook';
import { useMyQuarterReports } from '@hooks/Employee/Performance/query/useMyQuarterReports.hook';
import { useMyWorkUpdates } from '@hooks/Employee/Performance/query/useMyWorkUpdates.hook';
import { useTeamGoals } from '@hooks/Employee/Performance/query/useTeamGoals.hook';
import { useTeamWorkUpdates } from '@hooks/Employee/Performance/query/useTeamWorkUpdates.hook';
import type { PersonRef } from '@typeDefs/components/Employee/Performance/Performance.component.type';
import type { TeamGoalsRow, WorkUpdate } from '@typeDefs/services/api/performance.api.service.type';
import { hasTab, tabsFor } from '@utils/sections';

/**
 * The performance page: own quarterly goals (progress is YOURS to move, the
 * goals themselves come from your manager), the daily work update, and, for
 * an RM, the team's goal sheet and update sheet. One attainment formula
 * everywhere: Σ(progress×weight)/Σweight.
 */
const MyPerformancePage = () => {
  const today = todayStr();

  const { myGoals, isLoadingMyGoals, myGoalsError } = useMyGoals();
  const { me } = useMe();
  const { myWorkUpdates } = useMyWorkUpdates();
  // The My team tab is the Manager role's (the server lists it in `me.navigation`).
  const showTeam = hasTab(me, 'performance', 'team');
  const { teamGoals } = useTeamGoals(showTeam);
  const { myQuarterReports } = useMyQuarterReports();
  const { teamWorkUpdates } = useTeamWorkUpdates(showTeam);
  // RM: late entries for missed days waiting for a decision.
  const { lateUpdates } = useLateUpdates(showTeam);

  const [tab, setTab] = useState<'mine' | 'team'>('mine');
  const [lateFor, setLateFor] = useState<string | null>(null);
  const [managing, setManaging] = useState<PersonRef | null>(null);
  const [noteDraft, setNoteDraft] = useState<FeedbackDraft | null>(null);
  /** RM reaction to an update = a prefilled feedback note to that person. */
  const react = (person: PersonRef, date: string) =>
    setNoteDraft({
      recipient: person,
      type: 'appreciation',
      body: `Hi ${person.name.split(' ')[0]}, about your update on ${date}: `,
    });

  // ── Clicking a name in the team sections peeks at that person's LAST
  // FIVE work updates (30-day window), a quick read, not the full sheet.
  const [peek, setPeek] = useState<PersonRef | null>(null);
  // One day from the team grid: whose, and their entry.
  const [dayOpen, setDayOpen] = useState<{ person: PersonRef; update: WorkUpdate } | null>(null);

  // Progress: each goal card owns its slider value (see GoalProgressRow); the page only
  // saves. The hook's onSettled returns the refetch, so a save resolves once the list is fresh.
  const { updateGoalProgressAsync, updateGoalProgressError } = useUpdateGoalProgress();
  const saveProgress = useCallback(
    (id: string, value: number) => updateGoalProgressAsync({ id, value }),
    [updateGoalProgressAsync],
  );

  // Today's update editor, prefilled with today's note when one exists.
  const todays = myWorkUpdates?.updates.find((u) => u.date === today) ?? null;
  const [note, setNote] = useState<string | null>(null);
  const draft = note ?? todays?.note ?? '';
  const [tags, setTags] = useState<string[] | null>(null);
  const tagged = tags ?? todays?.goalIds ?? [];
  const { submitWorkUpdate, isSubmittingWorkUpdate, submitWorkUpdateError } = useSubmitWorkUpdate();
  const submitToday = () =>
    submitWorkUpdate(
      { note: draft.trim(), ...(tagged.length ? { goalIds: tagged } : {}) },
      {
        onSuccess: () => {
          setNote(null);
          setTags(null);
        },
      },
    );

  // RM: add-goal modal.
  const [goalFor, setGoalFor] = useState<TeamGoalsRow['employee'] | null>(null);
  const [goalDraft, setGoalDraft] = useState(EMPTY_GOAL);
  const closeAndResetGoal = () => {
    setGoalFor(null);
    setGoalDraft(EMPTY_GOAL);
  };

  if (isLoadingMyGoals) return <CardListSkeleton label='Loading goals' />;
  if (myGoalsError) return <QueryError error={myGoalsError} />;
  if (!myGoals) return null;

  const g = myGoals;
  const isRm = (teamGoals?.length ?? 0) > 0;
  const lateCount = lateUpdates?.length ?? 0;
  // Mine | My team: the tabs the server lists for this person (the team tab comes with the
  // Manager role); HR reach never shows here (that lives under HR → Quarter reports).
  const tabs = tabsFor(me, 'performance').map((t) => ({
    key: t.key as typeof tab,
    label: t.label,
    count: t.key === 'team' ? lateCount : undefined,
  }));
  const hasTeam = tabs.length > 1;
  const view = tabs.some((t) => t.key === tab) ? tab : (tabs[0]?.key ?? 'mine');

  return (
    <div className='w-full space-y-4'>
      <div className='flex flex-wrap items-baseline justify-between gap-2'>
        <h1 className='text-2xl font-semibold text-slate-800'>Goals &amp; updates</h1>
        <span className='flex items-center gap-2 text-sm text-slate-500'>
          <span className='rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-medium text-brand-700'>
            {g.cycle.name} ·{' '}
            {(() => {
              const n = Math.max(0, daysLeft(g.cycle.endDate, today));
              return `${n} ${n === 1 ? 'day' : 'days'} left`;
            })()}
          </span>
          {g.cycle.startDate} → {g.cycle.endDate}
        </span>
      </div>

      {hasTeam && <PageTabs tabs={tabs} active={view} onChange={setTab} />}

      {view === 'mine' && <MyPips />}

      {/* ── Own goals ──────────────────────────────────────── */}
      {view === 'mine' && (
        <MyGoalsCard
          goals={g}
          today={today}
          // Self-governing (reports to Admin): nobody above sets their goals.
          selfGoverned={me?.selfGoverned ?? false}
          onAddMine={() =>
            setGoalFor({ id: me!.id, name: me!.name, employeeCode: me!.employeeCode })
          }
          onCommit={saveProgress}
          progressError={updateGoalProgressError}
        />
      )}

      {/* ── Daily work update ──────────────────────────────── */}
      {view === 'mine' && (
        <DailyUpdateCard
          goals={g.goals}
          updates={myWorkUpdates}
          today={today}
          draft={draft}
          onDraft={setNote}
          tagged={tagged}
          onTags={setTags}
          onSubmit={submitToday}
          isSubmitting={isSubmittingWorkUpdate}
          submitError={submitWorkUpdateError}
          onFillLate={setLateFor}
        />
      )}

      {/* ── RM: late entries waiting ───────────────────────── */}
      {view === 'team' && lateCount > 0 && <LateQueueCard items={lateUpdates!} />}

      {/* ── Own quarter reports (CGP transparency) ─────────── */}
      {view === 'mine' && (myQuarterReports?.length ?? 0) > 0 && (
        <div className='rounded-xl border border-slate-200 bg-white p-5'>
          <h2 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>
            My quarter reports
          </h2>
          <ul className='mt-3 space-y-2'>
            {myQuarterReports!.map((r) => (
              <QuarterReportCard key={r.id} report={r} />
            ))}
          </ul>
        </div>
      )}

      {/* ── RM: the team's quarter reports ───────────────────── */}
      {view === 'team' && isRm && (
        <div className='rounded-xl border border-slate-200 bg-white p-5'>
          <h2 className='mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500'>
            Your people, quarter reports
          </h2>
          <QuarterBoard scope='rm' />
        </div>
      )}

      {/* ── RM: the team's goal sheet ──────────────────────── */}
      {view === 'team' && isRm && (
        <TeamGoalsTable
          rows={teamGoals ?? []}
          onPeek={setPeek}
          onManage={setManaging}
          onAddGoal={setGoalFor}
        />
      )}

      {/* ── RM: the team's update sheet (read-only) ────────── */}
      {view === 'team' && isRm && (teamWorkUpdates?.length ?? 0) > 0 && (
        <TeamUpdatesCard
          rows={teamWorkUpdates ?? []}
          onPeek={setPeek}
          onDay={(person, update) => setDayOpen({ person, update })}
          onReact={react}
        />
      )}

      {/* ── One day from the team grid ──────────────────────── */}
      {dayOpen && (
        <UpdateDayModal
          person={dayOpen.person}
          update={dayOpen.update}
          onClose={() => setDayOpen(null)}
          onReact={() => {
            react(dayOpen.person, dayOpen.update.date);
            setDayOpen(null);
          }}
        />
      )}

      {/* ── Last-5-updates peek ────────────────────────────── */}
      {peek && (
        <UpdatesPeekModal
          person={peek}
          onClose={() => setPeek(null)}
          onReact={(date) => {
            react(peek, date);
            setPeek(null);
          }}
        />
      )}

      {lateFor && (
        <LateUpdateModal
          date={lateFor}
          goals={g.goals}
          selfGoverned={me?.selfGoverned ?? false}
          onClose={() => setLateFor(null)}
        />
      )}
      {managing && <ManageGoalsModal person={managing} onClose={() => setManaging(null)} />}
      {noteDraft && <FeedbackModal draft={noteDraft} onClose={() => setNoteDraft(null)} />}

      {/* ── Add-goal modal ─────────────────────────────────── */}
      {goalFor && (
        <AddGoalModal
          person={goalFor}
          isMe={goalFor.id === me?.id}
          myWeightTotal={g.weightTotal}
          draft={goalDraft}
          setDraft={setGoalDraft}
          onClose={() => setGoalFor(null)}
          onCancel={closeAndResetGoal}
          onCreated={closeAndResetGoal}
        />
      )}
    </div>
  );
};

export default MyPerformancePage;
