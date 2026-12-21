import { Skeleton } from '@components/ui/skeleton';

/**
 * Loading placeholders shaped like the content they stand in for. Every query's loading state
 * uses one of these instead of a spinner or "Loading…" text. `label` is read by screen readers.
 */
const Busy = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div role='status' aria-label={label} aria-busy='true'>
    {children}
  </div>
);

/** Rows of a table: header bar plus `rows` lines of `columns` cells. */
export const TableSkeleton = ({
  rows = 5,
  columns = 4,
  label = 'Loading',
}: {
  rows?: number;
  columns?: number;
  label?: string;
}) => (
  <Busy label={label}>
    <div className='overflow-hidden rounded-xl border border-slate-200 bg-white'>
      <div className='flex gap-4 bg-slate-50 px-4 py-3'>
        {Array.from({ length: columns }, (_, c) => (
          <Skeleton key={c} className='h-3 flex-1' />
        ))}
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className='flex gap-4 border-t border-slate-100 px-4 py-3.5'>
          {Array.from({ length: columns }, (_, c) => (
            <Skeleton key={c} className={c === 0 ? 'h-4 flex-[2]' : 'h-4 flex-1'} />
          ))}
        </div>
      ))}
    </div>
  </Busy>
);

/** One card: a title line and a few text lines. */
export const CardSkeleton = ({
  lines = 3,
  label = 'Loading',
}: {
  lines?: number;
  label?: string;
}) => (
  <Busy label={label}>
    <div className='space-y-3 rounded-xl border border-slate-200 bg-white p-5'>
      <Skeleton className='h-5 w-1/3' />
      {Array.from({ length: lines }, (_, i) => (
        <Skeleton key={i} className={i === lines - 1 ? 'h-3 w-2/3' : 'h-3 w-full'} />
      ))}
    </div>
  </Busy>
);

/** A stack of cards, for card lists. */
export const CardListSkeleton = ({
  count = 3,
  label = 'Loading',
}: {
  count?: number;
  label?: string;
}) => (
  <Busy label={label}>
    <div className='space-y-3'>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className='space-y-3 rounded-xl border border-slate-200 bg-white p-5'>
          <Skeleton className='h-5 w-1/3' />
          <Skeleton className='h-3 w-full' />
          <Skeleton className='h-3 w-2/3' />
        </div>
      ))}
    </div>
  </Busy>
);

/** Simple lines, for short lists inside a card. */
export const ListSkeleton = ({
  rows = 4,
  label = 'Loading',
}: {
  rows?: number;
  label?: string;
}) => (
  <Busy label={label}>
    <div className='space-y-2'>
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className='h-4 w-full' />
      ))}
    </div>
  </Busy>
);

/** A detail view: heading, then label/value pairs. */
export const DetailSkeleton = ({
  fields = 6,
  label = 'Loading',
}: {
  fields?: number;
  label?: string;
}) => (
  <Busy label={label}>
    <div className='space-y-4'>
      <Skeleton className='h-6 w-1/2' />
      <div className='grid gap-4 sm:grid-cols-2'>
        {Array.from({ length: fields }, (_, i) => (
          <div key={i} className='space-y-1.5'>
            <Skeleton className='h-3 w-1/3' />
            <Skeleton className='h-4 w-2/3' />
          </div>
        ))}
      </div>
    </div>
  </Busy>
);

/** A form: labelled inputs and a button. */
export const FormSkeleton = ({
  fields = 4,
  label = 'Loading',
}: {
  fields?: number;
  label?: string;
}) => (
  <Busy label={label}>
    <div className='space-y-4'>
      {Array.from({ length: fields }, (_, i) => (
        <div key={i} className='space-y-1.5'>
          <Skeleton className='h-3 w-24' />
          <Skeleton className='h-9 w-full' />
        </div>
      ))}
      <Skeleton className='h-9 w-28' />
    </div>
  </Busy>
);

/** Inline text placeholder, for a number or a short value inside a sentence. */
export const TextSkeleton = ({ className = 'h-4 w-16' }: { className?: string }) => (
  <Skeleton className={`inline-block align-middle ${className}`} />
);
