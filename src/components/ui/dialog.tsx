import { Dialog as BaseDialog } from '@base-ui/react/dialog';
import type { ComponentProps, ReactNode } from 'react';

import { cn } from '@utils/cn';

/** shadcn-style dialog on Base UI: focus trap, Escape, outside click and labelling built in. */
export const Dialog = BaseDialog.Root;
export const DialogTrigger = BaseDialog.Trigger;
export const DialogClose = BaseDialog.Close;

export const DialogContent = ({
  className,
  children,
  ...props
}: ComponentProps<typeof BaseDialog.Popup> & { children: ReactNode }) => (
  <BaseDialog.Portal>
    <BaseDialog.Backdrop className='fixed inset-0 z-50 bg-slate-900/40 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0' />
    <BaseDialog.Popup
      className={cn(
        'fixed left-1/2 top-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl bg-white p-6 shadow-xl transition-[scale,opacity] data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0',
        className,
      )}
      {...props}
    >
      {children}
    </BaseDialog.Popup>
  </BaseDialog.Portal>
);

export const DialogTitle = ({ className, ...props }: ComponentProps<typeof BaseDialog.Title>) => (
  <BaseDialog.Title className={cn('text-lg font-semibold text-slate-800', className)} {...props} />
);

export const DialogDescription = ({
  className,
  ...props
}: ComponentProps<typeof BaseDialog.Description>) => (
  <BaseDialog.Description className={cn('mt-1 text-sm text-slate-500', className)} {...props} />
);
