/** The award's name as a brand chip. */
const AwardChip = ({ name }: { name: string }) => (
  <span className='rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700'>
    {name}
  </span>
);

export default AwardChip;
