import { Button } from '@components/ui/button';
import type {
  BrandButtonProps,
  IconButtonProps,
  RowButtonProps,
  TabButtonProps,
} from '@typeDefs/components/Common/Buttons.component.type';

/**
 * The app's buttons. Use these instead of a raw <button> with copied classes. `loading` disables
 * the button and swaps in `loadingLabel`, so a mutation can't be sent twice.
 */
const make = (
  variant:
    | 'primary'
    | 'secondary'
    | 'danger'
    | 'ghost'
    | 'link'
    | 'dangerLink'
    | 'success'
    | 'dangerOutline'
    | 'subtleLink',
  displayName: string,
) => {
  const BrandButton = ({
    loading,
    loadingLabel,
    size = 'md',
    disabled,
    children,
    ...props
  }: BrandButtonProps) => (
    <Button
      variant={variant}
      size={
        variant === 'link' || variant === 'dangerLink' || variant === 'subtleLink' ? 'inline' : size
      }
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && loadingLabel ? loadingLabel : children}
    </Button>
  );
  BrandButton.displayName = displayName;
  return BrandButton;
};

export const PrimaryButton = make('primary', 'PrimaryButton');
export const SecondaryButton = make('secondary', 'SecondaryButton');
export const DangerButton = make('danger', 'DangerButton');
export const GhostButton = make('ghost', 'GhostButton');
/** Text-only action inside a card or row ("Edit", "Duplicate"). */
export const LinkButton = make('link', 'LinkButton');
/** Text-only destructive action ("Take away", "Delete"). */
export const DangerLinkButton = make('dangerLink', 'DangerLinkButton');
/** Green confirm ("Approve", "Mark paid"). */
export const SuccessButton = make('success', 'SuccessButton');
/** Bordered destructive action that is not the main one ("Decline", "Withdraw"). */
export const DangerOutlineButton = make('dangerOutline', 'DangerOutlineButton');
/** Grey text-only action ("Cancel", "Withdraw" in a row). */
export const SubtleLinkButton = make('subtleLink', 'SubtleLinkButton');

/** A square button holding only an icon or symbol (zoom, close, more). */
export const IconButton = ({ className, ...props }: IconButtonProps) => (
  <Button variant='icon' size='icon' className={className} {...props} />
);

/** One tab of a tab bar: filled when active. `aria-pressed` tells screen readers which one. */
export const TabButton = ({ active, size = 'md', className, ...props }: TabButtonProps) => (
  <Button
    variant={active ? 'tabActive' : 'tab'}
    size={size === 'sm' ? 'sm' : 'md'}
    aria-pressed={active}
    className={className}
    {...props}
  />
);

/**
 * A list row, card or chart node that opens something. A plain `type='button'` with no styles
 * of its own (not even the base button's flex and nowrap), so the row keeps its layout.
 */
export const RowButton = ({ type = 'button', ...props }: RowButtonProps) => (
  <button type={type} {...props} />
);
