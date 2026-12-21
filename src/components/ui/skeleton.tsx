import type { HTMLAttributes } from 'react';

import { cn } from '@utils/cn';

/** shadcn-style skeleton block. Shape it with width and height classes. */
export const Skeleton = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    aria-hidden='true'
    className={cn('animate-pulse rounded-md bg-slate-200', className)}
    {...props}
  />
);
