import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@utils/cn';

/**
 * shadcn-style side drawer. Built on the Base UI dialog (focus trap, Escape, labelling) and
 * pinned to the right edge, like the drawers the screens already use.
 */
export const Drawer = BaseDialog.Root;
export const DrawerTrigger = BaseDialog.Trigger;
export const DrawerClose = BaseDialog.Close;
export const DrawerTitle = ({ className, ...props }: ComponentProps<typeof BaseDialog.Title>) => (
  <BaseDialog.Title className={cn('text-lg font-semibold text-slate-800', className)} {...props} />
);

export const DrawerContent = ({
  className,
  children,
  ...props
}: ComponentProps<typeof BaseDialog.Popup> & { children: ReactNode }) => (
  <BaseDialog.Portal>
    <BaseDialog.Backdrop className='fixed inset-0 z-40 bg-slate-900/30 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0' />
    <BaseDialog.Popup
      className={cn(
        'fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col overflow-y-auto bg-white shadow-xl transition-transform data-ending-style:translate-x-full data-starting-style:translate-x-full',
        className,
      )}
      {...props}
    >
      {children}
    </BaseDialog.Popup>
  </BaseDialog.Portal>
);
