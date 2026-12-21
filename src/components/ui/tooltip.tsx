import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip';
import type { ReactElement, ReactNode } from 'react';

/** shadcn-style tooltip on Base UI. `children` is the element that triggers it. */
export const Tooltip = ({
  content,
  children,
  side = 'top',
}: {
  content: ReactNode;
  children: ReactElement;
  side?: 'top' | 'bottom' | 'left' | 'right';
}) => (
  <BaseTooltip.Root>
    <BaseTooltip.Trigger render={children} />
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner side={side} sideOffset={6} className='z-50'>
        <BaseTooltip.Popup className='max-w-xs rounded-md bg-slate-800 px-2 py-1 text-xs text-white shadow transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0'>
          {content}
        </BaseTooltip.Popup>
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  </BaseTooltip.Root>
);

export const TooltipProvider = BaseTooltip.Provider;
