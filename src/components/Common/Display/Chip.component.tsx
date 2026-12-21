import Icon from '@components/Common/Display/Icon.component';
import type { ChipProps } from '@typeDefs/components/Common/Display.component.type';
import { cn } from '@utils/cn';

/** A pill: a filter toggle when `onClick` is set, a removable tag when `onRemove` is set. */
const Chip = ({ children, selected, onClick, onRemove }: ChipProps) => {
  const look = cn(
    'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs',
    selected
      ? 'border-brand-600 bg-brand-50 text-brand-600'
      : 'border-slate-200 bg-white text-slate-600',
  );
  return (
    <span className={look}>
      {onClick ? (
        <button type='button' aria-pressed={selected} onClick={onClick} className='hover:underline'>
          {children}
        </button>
      ) : (
        children
      )}
      {onRemove && (
        <button
          type='button'
          onClick={onRemove}
          aria-label='Remove'
          className='rounded-full text-slate-400 hover:text-slate-600'
        >
          <Icon name='close' className='size-3' />
        </button>
      )}
    </span>
  );
};

export default Chip;
