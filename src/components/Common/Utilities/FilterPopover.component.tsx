import Icon from '@components/Common/Display/Icon.component';
import { Popover, PopoverContent, PopoverTrigger } from '@components/ui/popover';
import type { FilterPopoverProps } from '@typeDefs/components/Common/Utilities.component.type';
import { buttonVariants } from '@components/ui/button';
import { LinkButton } from '@components/Common/Buttons/Buttons.component';

/** A "Filters" button that opens the filter controls in a popover. */
const FilterPopover = ({ label, activeCount = 0, onClear, children }: FilterPopoverProps) => (
  <Popover>
    <PopoverTrigger className={buttonVariants({ variant: 'secondary', size: 'md' })}>
      <Icon name='filter' />
      {label}
      {activeCount > 0 && (
        <span className='rounded-full bg-brand-600 px-1.5 text-xs font-medium text-white'>
          {activeCount}
        </span>
      )}
    </PopoverTrigger>
    <PopoverContent className='w-72 space-y-3'>
      {children}
      {onClear && activeCount > 0 && (
        <LinkButton onClick={onClear} className='text-xs'>
          Clear filters
        </LinkButton>
      )}
    </PopoverContent>
  </Popover>
);

export default FilterPopover;
