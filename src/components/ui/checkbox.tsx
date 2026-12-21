import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import type { ComponentProps } from 'react';

import { cn } from '@utils/cn';

/** shadcn-style checkbox on Base UI (a real button with role=checkbox). */
export const Checkbox = ({ className, ...props }: ComponentProps<typeof BaseCheckbox.Root>) => (
  <BaseCheckbox.Root
    className={cn(
      'flex size-4 shrink-0 items-center justify-center rounded border border-slate-400 bg-white data-checked:border-brand-600 data-checked:bg-brand-600 data-disabled:cursor-not-allowed data-disabled:opacity-50',
      className,
    )}
    {...props}
  >
    <BaseCheckbox.Indicator className='text-white data-unchecked:hidden'>
      <svg viewBox='0 0 12 12' className='size-3' fill='none' aria-hidden='true'>
        <path d='M2.5 6.5l2.5 2.5 4.5-5' stroke='currentColor' strokeWidth='1.8' />
      </svg>
    </BaseCheckbox.Indicator>
  </BaseCheckbox.Root>
);
