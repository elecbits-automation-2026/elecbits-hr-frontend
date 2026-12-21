import type { ReactNode } from 'react';

/** One framed section of the person sheet. */
const SheetCard = ({
  title,
  right,
  className = '',
  children,
}: {
  title: string;
  right?: ReactNode;
  className?: string;
  children: ReactNode;
}) => (
  <section className={`rounded-xl border border-slate-200 bg-white p-4 ${className}`}>
    <div className='flex flex-wrap items-baseline justify-between gap-2'>
      <h3 className='text-xs font-semibold uppercase tracking-wide text-slate-500'>{title}</h3>
      {right}
    </div>
    <div className='mt-3'>{children}</div>
  </section>
);

export default SheetCard;
