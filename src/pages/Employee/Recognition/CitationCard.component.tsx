import type { Recognition } from '@typeDefs/services/api/recognitions.api.service.type';
import type { CitationCardProps } from '@typeDefs/pages/Employee/Recognition/Recognition.page.type';
import AwardChip from '@pages/Employee/Recognition/AwardChip.component';
import { RowButton } from '@components/Common/Buttons/Buttons.component';

const statusChip = (r: Recognition) => {
  const cls =
    r.status === 'approved'
      ? 'bg-green-50 text-green-700'
      : r.status === 'declined'
        ? 'bg-red-50 text-red-700'
        : 'bg-amber-50 text-amber-700';
  const label = r.status === 'pending' ? 'with HR' : r.status;
  return <span className={`rounded-full px-2 py-0.5 text-xs ${cls}`}>{label}</span>;
};

const CitationCard = ({ r, showStatus, onName }: CitationCardProps) => (
  <div className='rounded-lg border border-slate-200 p-3'>
    <div className='flex flex-wrap items-center gap-2'>
      <AwardChip name={r.awardName} />
      {r.recipients.length > 1 ? (
        <span className='font-medium text-slate-800'>
          {r.recipients.map((p) => p.name).join(', ')}
        </span>
      ) : onName ? (
        <RowButton
          onClick={onName}
          title={`Open ${r.employee.name}'s sheet`}
          className='font-medium text-slate-800 hover:text-brand-600 hover:underline'
        >
          {r.employee.name}
        </RowButton>
      ) : (
        <span className='font-medium text-slate-800'>{r.employee.name}</span>
      )}
      <span className='text-xs text-slate-500'>
        nominated by {r.nominatedBy.name}
        {r.cycle ? ` · ${r.cycle}` : ''}
      </span>
      {showStatus && statusChip(r)}
    </div>
    <p className='mt-2 text-sm text-slate-600'>“{r.citation}”</p>
    {r.status === 'declined' && r.decisionReason && (
      <p className='mt-1 text-xs text-red-600'>Declined: {r.decisionReason}</p>
    )}
  </div>
);

export default CitationCard;
