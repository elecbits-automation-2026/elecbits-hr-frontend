import type { PersonCareer, TeamCareerRow } from '@typeDefs/services/api/career.api.service.type';
import RoadmapNotes from '@components/Employee/Growth/RoadmapNotes.component';
import SheetCard from '@components/Employee/MyTeam/SheetCard.component';
import { shortDate } from '@components/Employee/MyTeam/personSheet';

/** The sheet's growth card: awards, an open roadmap and its notes. */
const PersonSheetGrowth = ({
  employeeId,
  careerRow,
  personCareer,
  awards,
  openTrack,
  dueConversation,
}: {
  employeeId: string;
  careerRow: TeamCareerRow | null;
  personCareer: PersonCareer | undefined;
  awards: number;
  openTrack: PersonCareer['track'] | TeamCareerRow['track'];
  dueConversation: boolean;
}) => (
  <SheetCard
    title='Growth'
    right={
      dueConversation ? (
        <span className='rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700'>
          due a conversation
        </span>
      ) : undefined
    }
  >
    <div className='flex flex-wrap items-center gap-2 text-sm'>
      {openTrack && (
        <span className='rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700'>
          conversation open
        </span>
      )}
      {careerRow && (
        <span className='rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700'>
          {awards} award{awards === 1 ? '' : 's'}
          {careerRow.lastRecognizedAt &&
            ` · last ${shortDate(careerRow.lastRecognizedAt.slice(0, 10))}`}
        </span>
      )}
    </div>
    {dueConversation && (
      <p className='mt-2 text-xs text-slate-500'>
        Nothing recognized and no roadmap open, that combination is how somebody good starts looking
        elsewhere without saying anything first.
      </p>
    )}
    {personCareer?.track && (
      <div className='mt-4'>
        <div>
          <h4 className='text-xs font-medium text-slate-500'>Roadmap notes</h4>
          <div className='mt-2'>
            <RoadmapNotes
              notes={personCareer.notes}
              trackId={personCareer.track.id}
              employeeId={employeeId}
            />
          </div>
        </div>
      </div>
    )}
  </SheetCard>
);

export default PersonSheetGrowth;
