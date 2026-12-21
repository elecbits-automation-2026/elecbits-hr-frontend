import type { ExitFactProps } from '@typeDefs/components/Common/Exits/ExitCard.component.type';

/** A label over its value, in the exit card's facts grid. */
const ExitFact = ({ label, value }: ExitFactProps) => (
  <div className='text-sm'>
    <p className='text-xs text-slate-500'>{label}</p>
    <p className='text-slate-700'>{value}</p>
  </div>
);

export default ExitFact;
