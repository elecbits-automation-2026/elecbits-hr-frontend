import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';

import type { MyCareer, TeamCareerRow } from '@typeDefs/services/api/career.api.service.type';
import PageTabs from '@components/Common/Tabs/PageTabs.component';
import RoadmapNotes from '@components/Employee/Growth/RoadmapNotes.component';
import {
  LinkButton,
  PrimaryButton,
  SecondaryButton,
  SuccessButton,
} from '@components/Common/Buttons/Buttons.component';
import { CardSkeleton, ListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { useCareerTrack } from '@hooks/Employee/Growth/mutation/useCareerTrack.hook';
import { useCareerTeam } from '@hooks/Employee/Growth/query/useCareerTeam.hook';
import { useMyCareer } from '@hooks/Employee/Growth/query/useMyCareer.hook';
import { usePersonCareer } from '@hooks/Employee/Growth/query/usePersonCareer.hook';
import { useTeamGoals } from '@hooks/Employee/Growth/query/useTeamGoals.hook';
import { useMe } from '@hooks/Common/Navigation/query/useMe.hook';
import { apiErrorMessage } from '@utils/apiError';
import { hasTab, tabsFor } from '@utils/sections';
import QueryError from '@components/Common/Utilities/QueryError.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';

const DAY_MS = 86_400_000;

/** One line naming the weakest area, derived, in a fixed order. */
const readingOf = (c: MyCareer): string => {
  const att = c.evidence.quarter.attainment;
  if (att !== null && att < 60)
    return `This quarter's goals are at ${att}%. Closing the gap there is the clearest signal you can send.`;
  if (c.evidence.recognitions === 0)
    return 'No recognition on record yet. When something lands well, make sure it gets written up, the board is where this card looks.';
  return 'Nothing on this card is holding you back. Ask for the conversation.';
};

const dueConversation = (r: TeamCareerRow): boolean => {
  if (r.track) return false;
  if (!r.lastRecognizedAt) return true;
  return Date.now() - Date.parse(r.lastRecognizedAt) > 90 * DAY_MS;
};

/** A report's open roadmap: its notes, with the composer (RM-or-HR). */
const TeamNotesModal = ({ row, onClose }: { row: TeamCareerRow; onClose: () => void }) => {
  const {
    personCareer: person,
    isLoadingPersonCareer,
    personCareerError,
  } = usePersonCareer(row.employee.id);
  return (
    <ModalShell onClose={onClose}>
      <div className='max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-xl bg-white p-6 shadow-lg'>
        <div className='flex items-start justify-between gap-3'>
          <div>
            <h2 className='text-lg font-semibold text-slate-800'>
              {row.employee.name}&rsquo;s roadmap
            </h2>
            {person?.track && (
              <p className='text-xs text-slate-500'>
                Open since {person.track.createdAt.slice(0, 10)}
              </p>
            )}
          </div>
          <SecondaryButton onClick={onClose} className='px-2.5 py-1'>
            Close
          </SecondaryButton>
        </div>
        <div className='mt-4'>
          {isLoadingPersonCareer && <ListSkeleton rows={3} label='Loading notes' />}
          {personCareerError && (
            <p className='text-sm text-red-600'>{apiErrorMessage(personCareerError)}</p>
          )}
          {person && (
            <RoadmapNotes
              notes={person.notes}
              trackId={person.track?.id}
              employeeId={row.employee.id}
            />
          )}
        </div>
      </div>
    </ModalShell>
  );
};

/** Derived evidence and the roadmap conversation. */
const MyGrowthPage = () => {
  const [closing, setClosing] = useState<TeamCareerRow | null>(null);
  const [notesFor, setNotesFor] = useState<TeamCareerRow | null>(null);
  // ?tab=team opens that tab directly (roadmap-request bells).
  const [params] = useSearchParams();
  const [tab, setTab] = useState<'mine' | 'team'>(() => {
    const t = params.get('tab');
    return t === 'team' ? t : 'mine';
  });
  const { me } = useMe(60_000);

  const { myCareer, isLoadingMyCareer, myCareerError } = useMyCareer();
  // The My team tab is the Manager role's (the server lists it in `me.navigation`).
  const showTeam = hasTab(me, 'growth', 'team');
  const { careerTeam: team } = useCareerTeam(showTeam);
  // This quarter's goal attainment per person (the same rows as Goals → My team).
  const { teamGoals } = useTeamGoals((team?.length ?? 0) > 0);
  const goalsFor = (id: string) => teamGoals?.find((g) => g.employee.id === id);

  const {
    requestRoadmap,
    isRequestingRoadmap,
    requestRoadmapError,
    openTrack,
    isOpeningTrack,
    openTrackError,
    closeTrack,
    isClosingTrack,
    closeTrackError,
  } = useCareerTrack();
  const close = (id: string, outcome: 'met' | 'closed') =>
    closeTrack({ id, outcome }, { onSettled: () => setClosing(null) });

  if (isLoadingMyCareer) return <CardSkeleton lines={4} label='Loading career path' />;
  if (myCareerError) return <QueryError error={myCareerError} />;
  if (!myCareer) return null;

  const c = myCareer;
  // Mine | My team: the tabs the server lists for this person.
  const hasTeam = showTeam && (team?.length ?? 0) > 0;
  const dueCount = (team ?? []).filter(dueConversation).length;
  const counts: Record<string, number> = { team: dueCount };
  const tabs = tabsFor(me, 'growth')
    .filter((t) => t.key !== 'team' || hasTeam)
    .map((t) => ({ key: t.key as typeof tab, label: t.label, count: counts[t.key] }));
  const view = tabs.some((t) => t.key === tab) ? tab : (tabs[0]?.key ?? 'mine');

  return (
    <div className='w-full space-y-4'>
      <h1 className='text-2xl font-semibold text-slate-800'>Career path</h1>

      <PageTabs tabs={tabs} active={view} onChange={setTab} />

      {view === 'mine' && (
        <>
          {/* Evidence + conversation */}
          <div className='rounded-xl border border-slate-200 bg-white p-5'>
            <h2 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>
              The evidence, read from the record, not typed in
            </h2>
            <div className='mt-3 flex flex-wrap gap-6 text-sm'>
              <div>
                <p className='text-2xl font-semibold text-slate-800'>
                  {c.evidence.updateDays30.withUpdate}
                  <span className='text-base font-normal text-slate-500'>
                    /{c.evidence.updateDays30.workingDays}
                  </span>
                </p>
                <p className='text-xs text-slate-500'>working days with an update, last 30</p>
              </div>
              <div>
                <p className='text-2xl font-semibold text-slate-800'>{c.evidence.punchedDays30}</p>
                <p className='text-xs text-slate-500'>days punched in, last 30</p>
              </div>
              <div>
                <p className='text-2xl font-semibold text-slate-800'>{c.evidence.recognitions}</p>
                <p className='text-xs text-slate-500'>awards on the board</p>
              </div>
              <div>
                <p className='text-2xl font-semibold text-slate-800'>
                  {c.evidence.appreciationNotes}
                </p>
                <p className='text-xs text-slate-500'>appreciation notes received</p>
              </div>
              <div>
                <p className='text-2xl font-semibold text-slate-800'>
                  {c.evidence.quarter.attainment === null
                    ? '-'
                    : `${c.evidence.quarter.attainment}%`}
                </p>
                <p className='text-xs text-slate-500'>
                  {c.evidence.quarter.attainment === null
                    ? `no goals in ${c.evidence.quarter.name} yet`
                    : `goal attainment, ${c.evidence.quarter.name}`}
                </p>
              </div>
            </div>
            <p className='mt-3 text-sm text-slate-600'>{readingOf(c)}</p>

            <div className='mt-4 border-t border-slate-100 pt-4'>
              {c.track ? (
                <div className='text-sm'>
                  <span className='rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700'>
                    conversation open
                  </span>
                  <span className='ml-2 text-slate-600'>
                    {c.track.openedByName ? `opened by ${c.track.openedByName} · ` : ''}
                    {c.track.createdAt.slice(0, 10)}
                  </span>
                  {c.track.note && <p className='mt-1 text-xs text-slate-500'>{c.track.note}</p>}
                  <h3 className='mt-4 text-xs font-semibold uppercase tracking-wide text-slate-500'>
                    Notes from your manager
                  </h3>
                  <div className='mt-2'>
                    <RoadmapNotes notes={c.notes} />
                  </div>
                </div>
              ) : (
                <>
                  {requestRoadmapError && (
                    <p className='mb-2 text-sm text-red-600'>
                      {apiErrorMessage(requestRoadmapError)}
                    </p>
                  )}
                  <PrimaryButton
                    disabled={!c.selfRequest.allowed}
                    loading={isRequestingRoadmap}
                    loadingLabel='Requesting…'
                    onClick={() => requestRoadmap()}
                  >
                    Request a roadmap conversation
                  </PrimaryButton>
                  {c.selfRequest.allowed ? (
                    <p className='mt-1 text-xs text-slate-500'>
                      Opens a conversation with your manager about your next step.
                    </p>
                  ) : (
                    <div className='mt-2 text-xs text-slate-500'>
                      <p>Not yet, you can ask once:</p>
                      <ul className='mt-1 list-disc space-y-0.5 pl-5'>
                        {c.selfRequest.blockers.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                      <p className='mt-1 text-slate-500'>
                        Your manager or HR can still open the conversation for you at any time.
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </>
      )}

      {/* Manager view */}
      {view === 'team' && hasTeam && (
        <div className='rounded-xl border border-slate-200 bg-white p-5'>
          <h2 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>
            Your people
          </h2>
          {openTrackError && (
            <p className='mt-2 text-sm text-red-600'>{apiErrorMessage(openTrackError)}</p>
          )}
          {closeTrackError && (
            <p className='mt-2 text-sm text-red-600'>{apiErrorMessage(closeTrackError)}</p>
          )}
          <div className='overflow-x-auto'>
            <table className='mt-3 min-w-full text-sm'>
              <thead>
                <tr className='text-left text-xs uppercase tracking-wide text-slate-500'>
                  <th className='py-2 pr-4'>Person</th>
                  <th className='py-2 pr-4'>Goals this quarter</th>
                  <th className='py-2 pr-4'>Awards</th>
                  <th className='py-2 pr-4'>Roadmap</th>
                  <th className='py-2'></th>
                </tr>
              </thead>
              <tbody>
                {(team ?? []).map((r) => (
                  <tr key={r.employee.id} className='border-t border-slate-100'>
                    <td className='py-2.5 pr-4'>
                      <span className='font-medium text-slate-700'>{r.employee.name}</span>
                      {dueConversation(r) && (
                        <span className='ml-2 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700'>
                          due a conversation
                        </span>
                      )}
                    </td>
                    <td className='py-2.5 pr-4 text-slate-600'>
                      {(() => {
                        const goals = goalsFor(r.employee.id);
                        if (!goals || goals.goalCount === 0)
                          return <span className='text-xs text-slate-500'>no goals</span>;
                        return (
                          <>
                            {goals.attainment ?? 0}%
                            <span className='ml-1 text-xs text-slate-500'>
                              ({goals.goalCount} {goals.goalCount === 1 ? 'goal' : 'goals'})
                            </span>
                            {goals.atRisk > 0 && (
                              <span className='ml-2 rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700'>
                                {goals.atRisk} at risk
                              </span>
                            )}
                          </>
                        );
                      })()}
                    </td>
                    <td className='py-2.5 pr-4 text-slate-600'>
                      {r.recognitions}
                      {r.lastRecognizedAt && (
                        <span className='ml-1 text-xs text-slate-500'>
                          (last {r.lastRecognizedAt.slice(0, 10)})
                        </span>
                      )}
                    </td>
                    <td className='py-2.5 pr-4'>
                      {r.track ? (
                        <span className='rounded-full bg-green-50 px-2 py-0.5 text-xs text-green-700'>
                          open
                        </span>
                      ) : (
                        <span className='text-xs text-slate-500'>none</span>
                      )}
                    </td>
                    <td className='py-2.5 text-right'>
                      {r.track ? (
                        <span className='inline-flex gap-3'>
                          <LinkButton
                            onClick={() => setNotesFor(r)}
                            className='text-xs hover:text-brand-600 hover:underline'
                          >
                            Notes
                          </LinkButton>
                          <LinkButton
                            onClick={() => setClosing(r)}
                            className='text-xs hover:text-brand-600 hover:underline'
                          >
                            Close
                          </LinkButton>
                        </span>
                      ) : (
                        <LinkButton
                          disabled={isOpeningTrack}
                          onClick={() => openTrack(r.employee.id)}
                          className='text-xs hover:text-brand-600 hover:underline'
                        >
                          Open conversation
                        </LinkButton>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {notesFor && <TeamNotesModal row={notesFor} onClose={() => setNotesFor(null)} />}

      {closing?.track && (
        <ModalShell onClose={() => setClosing(null)}>
          <div className='w-full max-w-md rounded-xl bg-white p-6 shadow-lg'>
            <h2 className='text-lg font-semibold text-slate-800'>
              Close the conversation for {closing.employee.name}?
            </h2>
            <p className='mt-1 text-xs text-slate-500'>
              “Met” means the step up is agreed; “closed” ends it without one (they wait out the
              cooldown before asking again).
            </p>
            <div className='mt-4 flex justify-end gap-2'>
              <SecondaryButton onClick={() => setClosing(null)}>Back</SecondaryButton>
              <SecondaryButton
                loading={isClosingTrack}
                onClick={() => close(closing.track!.id, 'closed')}
              >
                Closed
              </SecondaryButton>
              <SuccessButton
                disabled={isClosingTrack}
                onClick={() => close(closing.track!.id, 'met')}
              >
                Met
              </SuccessButton>
            </div>
          </div>
        </ModalShell>
      )}
    </div>
  );
};

export default MyGrowthPage;
