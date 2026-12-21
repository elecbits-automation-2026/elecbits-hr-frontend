import type { ExitSectionProps } from '@typeDefs/components/Common/Exits/ExitCard.component.type';

/** A titled block of the exit card. */
const ExitSection = ({ title, children }: ExitSectionProps) => (
  <section className='space-y-2'>
    <h3 className='text-sm font-semibold text-slate-700'>{title}</h3>
    {children}
  </section>
);

export default ExitSection;
