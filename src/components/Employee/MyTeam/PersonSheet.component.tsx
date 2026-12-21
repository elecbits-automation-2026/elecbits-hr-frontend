import type { AttendanceDay } from '@typeDefs/services/api/attendance.api.service.type';
import PersonAssets from '@components/Ops/PersonAssets.component';
import OnboardingDetailsEditor from '@components/Common/Onboarding/OnboardingDetailsEditor.component';
import { PersonPips } from '@components/Common/Pip/PipLists.component';
import { IconButton, PrimaryButton } from '@components/Common/Buttons/Buttons.component';
import ModalShell from '@components/Common/Utilities/ModalShell.component';
import PersonSheetAttendance from '@components/Employee/MyTeam/PersonSheetAttendance.component';
import PersonSheetBalances from '@components/Employee/MyTeam/PersonSheetBalances.component';
import PersonSheetGoals from '@components/Employee/MyTeam/PersonSheetGoals.component';
import PersonSheetGrowth from '@components/Employee/MyTeam/PersonSheetGrowth.component';
import PersonSheetNotes from '@components/Employee/MyTeam/PersonSheetNotes.component';
import PersonSheetQuarter from '@components/Employee/MyTeam/PersonSheetQuarter.component';
import PersonSheetUpdates from '@components/Employee/MyTeam/PersonSheetUpdates.component';
import SheetCard from '@components/Employee/MyTeam/SheetCard.component';
import {
  STATUS_CHIP,
  attendanceCounts,
  initialsOf,
  niceDate,
  pctTone,
  todayStr,
} from '@components/Employee/MyTeam/personSheet';
import { PERMISSIONS } from '@constants/Common/auth/permissions.generated';
import { useCareerTeam } from '@hooks/Employee/MyTeam/query/useCareerTeam.hook';
import { useMe } from '@hooks/Common/Navigation/query/useMe.hook';
import { usePersonCareer } from '@hooks/Employee/MyTeam/query/usePersonCareer.hook';
import { useTeamMemberGoals } from '@hooks/Employee/MyTeam/query/useTeamMemberGoals.hook';
import { useTeamMemberUpdates } from '@hooks/Employee/MyTeam/query/useTeamMemberUpdates.hook';
import { holds } from '@utils/sections';
import { tenureOf } from '@utils/tenure';
import type {
  SheetPerson,
  SheetStat,
} from '@typeDefs/components/Employee/MyTeam/PersonSheet.component.type';

/**
 * The RM's read-only 360° of one report (adopted from the old HR tool's
 * PersonSheet): identity, this quarter's goals, the last updates they wrote,
 * attendance this month, leave balances and growth state, and deliberately
 * NO pay. Menstrual leave never reaches this view (the backend strips it),
 * and nothing on this sheet writes to their record.
 */
const PersonSheet = ({
  member,
  days,
  onClose,
  onNote,
}: {
  member: SheetPerson;
  /** This month's classified days (team or org attendance query; may be empty). */
  days: AttendanceDay[];
  onClose: () => void;
  /** Omitted where the feedback modal isn't wired, the button hides. */
  onNote?: (m: SheetPerson) => void;
}) => {
  const today = todayStr();

  const { goals: g, isLoadingGoals, goalsError } = useTeamMemberGoals(member.id);
  const { updates } = useTeamMemberUpdates(member.id);
  const { me } = useMe();
  // HR opens this sheet too (People, Org structure) without a team of their own.
  const { careerTeam } = useCareerTeam(!!me && holds(me, PERMISSIONS.TEAM_CAREER.VIEW));
  const { personCareer } = usePersonCareer(member.id);

  const { counts, working, attPct } = attendanceCounts(days, today);

  const theirUpdates = (updates ?? []).slice(0, 5);

  const careerRow = (careerTeam ?? []).find((r) => r.employee.id === member.id) ?? null;

  const awards = careerRow?.recognitions ?? 0;
  const openTrack = personCareer?.track ?? careerRow?.track ?? null;
  const dueConversation = careerRow !== null && awards === 0 && !openTrack;

  const stats: SheetStat[] = [
    {
      n: g?.attainment === null || g?.attainment === undefined ? '-' : `${g.attainment}%`,
      label: 'goal attainment',
      tone: g?.attainment != null ? pctTone(g.attainment) : undefined,
    },
    {
      n: attPct === null ? '-' : `${attPct}%`,
      label: 'attendance this month',
      tone: attPct !== null ? pctTone(attPct) : undefined,
    },
    { n: `${theirUpdates.length}`, label: 'updates, last 14 days' },
    // career/team is chain-scoped, on the HR People page the row may be
    // missing for someone outside the viewer's chain; '-' beats a false 0.
    {
      n: careerRow ? `${awards}` : '-',
      label: awards === 1 ? 'award on the board' : 'awards on the board',
    },
  ];

  return (
    <ModalShell onClose={onClose}>
      {/* The backdrop: a click outside the sheet closes it (Escape does too). */}
      <div role='presentation' className='absolute inset-0' onClick={onClose} />
      <div className='relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-slate-50 shadow-xl'>
        {/* ── header ── */}
        <div className='sticky top-0 z-10 border-b border-slate-200 bg-white px-6 py-4'>
          <div className='flex flex-wrap items-center gap-4'>
            <div className='flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white'>
              {initialsOf(member.name)}
            </div>
            <div className='min-w-0 flex-1'>
              <div className='flex flex-wrap items-center gap-2'>
                <h2 className='text-lg font-semibold text-slate-800'>{member.name}</h2>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${STATUS_CHIP[member.status]}`}
                >
                  {member.status}
                </span>
              </div>
              <p className='mt-0.5 truncate text-sm text-slate-500'>
                {member.designation ?? 'No designation'}
                {member.department && <> · {member.department}</>}
                <span className='ml-2 font-mono text-xs text-slate-500'>{member.employeeCode}</span>
              </p>
              {member.dateOfJoining && (
                <p className='mt-0.5 text-xs text-slate-500'>
                  joined {niceDate(member.dateOfJoining)} · {tenureOf(member.dateOfJoining)} with us
                </p>
              )}
            </div>
            <IconButton
              onClick={onClose}
              aria-label='Close'
              className='h-auto w-auto p-1.5 hover:text-slate-600'
            >
              <svg
                width='18'
                height='18'
                viewBox='0 0 20 20'
                fill='none'
                stroke='currentColor'
                strokeWidth='2'
                strokeLinecap='round'
              >
                <path d='M5 5l10 10M15 5L5 15' />
              </svg>
            </IconButton>
          </div>
        </div>

        <div className='space-y-4 p-6'>
          {/* ── stat tiles ── */}
          <div className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
            {stats.map((s) => (
              <div key={s.label} className='rounded-xl border border-slate-200 bg-white px-4 py-3'>
                <p className={`text-xl font-semibold tabular-nums ${s.tone ?? 'text-slate-800'}`}>
                  {s.n}
                </p>
                <p className='mt-0.5 text-xs leading-tight text-slate-500'>{s.label}</p>
              </div>
            ))}
          </div>

          <PersonSheetGoals goals={g} isLoading={isLoadingGoals} error={goalsError} />

          <div className='grid gap-4 lg:grid-cols-2'>
            <PersonSheetUpdates updates={theirUpdates} />

            <div className='space-y-4'>
              <PersonSheetAttendance counts={counts} working={working} />
              <PersonSheetBalances employeeId={member.id} />
            </div>
          </div>

          {/* ── last quarter + notes history + PIP ── */}
          <div className='grid gap-4 sm:grid-cols-2'>
            <PersonSheetQuarter employeeId={member.id} />
            <SheetCard title='PIP'>
              {/* The server says whether the viewer may start one (RM, or HR when no RM). */}
              <PersonPips employeeId={member.id} />
            </SheetCard>
          </div>

          <PersonSheetNotes employeeId={member.id} name={member.name} />

          <PersonSheetGrowth
            employeeId={member.id}
            careerRow={careerRow}
            personCareer={personCareer}
            awards={awards}
            openTrack={openTrack}
            dueConversation={dueConversation}
          />

          <PersonAssets employeeId={member.id} />

          {/* HR with the onboarding keys: buddy, kit, documents, onboarded. */}
          {me && holds(me, PERMISSIONS.ONBOARDING_DETAILS.VIEW) && (
            <SheetCard title='Onboarding'>
              <OnboardingDetailsEditor
                target={member.id}
                canEdit={holds(me, PERMISSIONS.ONBOARDING_DETAILS.UPDATE)}
              />
            </SheetCard>
          )}

          {/* ── footer ── */}
          <div className='flex flex-wrap items-center justify-between gap-3 pb-1'>
            <p className='max-w-md text-xs text-slate-500'>
              No pay on this sheet, and nothing here changes their record, roadmap notes are the one
              thing you can add. None of it replaces asking them.
            </p>
            {onNote && <PrimaryButton onClick={() => onNote(member)}>Send a note</PrimaryButton>}
          </div>
        </div>
      </div>
    </ModalShell>
  );
};

export default PersonSheet;
