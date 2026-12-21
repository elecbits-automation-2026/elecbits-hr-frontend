import {
  DangerButton,
  PrimaryButton,
  SecondaryButton,
} from '@components/Common/Buttons/Buttons.component';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@components/ui/dialog';
import type { ConfirmDialogProps } from '@typeDefs/components/Common/Utilities.component.type';

/** Ask before an action that can't be undone. Shows the server's refusal inside the dialog. */
const ConfirmDialog = ({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  pendingLabel,
  tone = 'primary',
  pending,
  error,
  onConfirm,
}: ConfirmDialogProps) => {
  const Confirm = tone === 'danger' ? DangerButton : PrimaryButton;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-md'>
        <DialogTitle>{title}</DialogTitle>
        {description && <DialogDescription>{description}</DialogDescription>}
        {error && <p className='mt-3 text-sm text-red-600'>{error}</p>}
        <div className='mt-5 flex justify-end gap-2'>
          <SecondaryButton onClick={() => onOpenChange(false)}>Cancel</SecondaryButton>
          <Confirm loading={pending} loadingLabel={pendingLabel} onClick={onConfirm}>
            {confirmLabel}
          </Confirm>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmDialog;
