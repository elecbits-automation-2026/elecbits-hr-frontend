import type { HTMLAttributes } from 'react';

import { cn } from '@utils/cn';

/** shadcn-style card: the white bordered panel the screens already use. */
export const Card = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('rounded-xl border border-slate-200 bg-white p-5', className)} {...props} />
);

export const CardHeader = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn('mb-3 flex flex-wrap items-baseline justify-between gap-3', className)}
    {...props}
  />
);

export const CardTitle = ({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) => (
  <h2 className={cn('text-lg font-semibold text-slate-800', className)} {...props}>
    {children}
  </h2>
);
