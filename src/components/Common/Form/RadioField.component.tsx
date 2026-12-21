import { useId } from 'react';

import type { ChoiceFieldProps } from '@typeDefs/components/Common/Form.component.type';
import { cn } from '@utils/cn';

/** One radio option with its label beside it. Give every option of a group the same `name`. */
const RadioField = ({ label, hint, className, id, ...props }: ChoiceFieldProps) => {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <div className={cn('flex items-start gap-2', label ? '[&>input]:mt-0.5' : '', className)}>
      <input
        id={fieldId}
        type='radio'
        aria-describedby={hint ? `${fieldId}-hint` : undefined}
        className='h-4 w-4 border-slate-300 accent-brand-600 disabled:cursor-not-allowed'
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

export default RadioField;
