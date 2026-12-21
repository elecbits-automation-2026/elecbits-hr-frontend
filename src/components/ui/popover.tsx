import { Popover as BasePopover } from '@base-ui/react/popover';
import type { ComponentProps } from 'react';

import { cn } from '@utils/cn';

/** shadcn-style popover on Base UI. */
export const Popover = BasePopover.Root;
export const PopoverTrigger = BasePopover.Trigger;
export const PopoverClose = BasePopover.Close;

export const PopoverContent = ({
  className,
  side = 'bottom',
  align = 'start',
  sideOffset = 6,
  ...props
}: ComponentProps<typeof BasePopover.Popup> & {
  side?: 'top' | 'bottom' | 'left' | 'right';
  align?: 'start' | 'center' | 'end';
  sideOffset?: number;
}) => (
  <BasePopover.Portal>
    <BasePopover.Positioner side={side} align={align} sideOffset={sideOffset} className='z-50'>
      <BasePopover.Popup
        className={cn(
          'min-w-48 rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700 shadow-lg outline-none transition-[scale,opacity] data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0',
          className,
        )}
        {...props}
      />
    </BasePopover.Positioner>
  </BasePopover.Portal>
);
