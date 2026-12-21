import { useId } from 'react';

import type { ChoiceFieldProps } from '@typeDefs/components/Common/Form.component.type';
import { cn } from '@utils/cn';

/** A checkbox with its label beside it; clicking the label ticks it. */
const CheckboxField = ({ label, hint, className, id, ...props }: ChoiceFieldProps) => {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <div className={cn('flex items-start gap-2', label ? '[&>input]:mt-0.5' : '', className)}>
      <input
        id={fieldId}
        type='checkbox'
        aria-describedby={hint ? `${fieldId}-hint` : undefined}
        className='h-4 w-4 rounded border-slate-300 accent-brand-600 disabled:cursor-not-allowed'
        {...props}
      />
      {label && (
        <label htmlFor={fieldId} className='text-sm text-slate-700'>
          {label}
          {hint && (
            <span id={`${fieldId}-hint`} className='block text-xs text-slate-500'>
              {hint}
            </span>
          )}
        </label>
      )}
    </div>
  );
};

export default CheckboxField;
