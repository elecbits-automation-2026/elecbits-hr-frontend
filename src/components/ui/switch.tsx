import { Switch as BaseSwitch } from '@base-ui/react/switch';
import type { ComponentProps } from 'react';

import { cn } from '@utils/cn';

/** shadcn-style switch on Base UI. */
export const Switch = ({ className, ...props }: ComponentProps<typeof BaseSwitch.Root>) => (
  <BaseSwitch.Root
    className={cn(
      'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-slate-300 transition-colors data-checked:bg-brand-600 data-disabled:cursor-not-allowed data-disabled:opacity-50',
      className,
    )}
    {...props}
  >
    <BaseSwitch.Thumb className='block size-4 translate-x-0.5 rounded-full bg-white shadow transition-transform data-checked:translate-x-[1.125rem]' />
  </BaseSwitch.Root>
);
