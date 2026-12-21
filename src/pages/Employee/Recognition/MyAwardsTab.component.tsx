import type { MyAwardsTabProps } from '@typeDefs/pages/Employee/Recognition/Recognition.page.type';
import AwardChip from '@pages/Employee/Recognition/AwardChip.component';
import CitationCard from '@pages/Employee/Recognition/CitationCard.component';
import { ListSkeleton } from '@components/Common/Skeletons/Skeletons.component';
import { CADENCE_LABEL, inr } from '@constants/Employee/recognition.constants';

/** The caller's own awards; when there are none, the awards on offer. */
const MyAwardsTab = ({ awards, isLoading, catalog }: MyAwardsTabProps) => (
  <>
    {isLoading && <ListSkeleton label='Loading your awards' />}
    {awards && awards.length === 0 && (
      <div className='space-y-3'>
        <div>
          <p className='text-sm font-medium text-slate-700'>No awards in your name yet.</p>
          <p className='mt-0.5 text-sm text-slate-500'>
            That isn&rsquo;t a verdict. An award only exists when someone who saw the work writes it
            up, and you can&rsquo;t nominate yourself.
            {catalog && catalog.length > 0 && ' These are the awards on offer:'}
          </p>
        </div>
        {catalog && catalog.length > 0 && (
          <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-3'>
            {catalog.map((a) => (
              <div key={a.key} className='rounded-lg border border-slate-200 bg-slate-50 p-3'>
                <div className='flex flex-wrap items-center justify-between gap-2'>
                  <AwardChip name={a.name} />
                  <span className='text-sm font-semibold tabular-nums text-slate-700'>
                    {inr(a.valueInr)}
                  </span>
                </div>
                <p className='mt-2 text-xs font-semibold uppercase tracking-wide text-slate-500'>
                  {CADENCE_LABEL[a.cadence]}
                  {a.team && ' · can go to a team, value split equally'}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    )}
    <div className='space-y-2'>
      {(awards ?? []).map((r) => (
        <CitationCard key={r.id} r={r} />
      ))}
    </div>
  </>
);

export default MyAwardsTab;
