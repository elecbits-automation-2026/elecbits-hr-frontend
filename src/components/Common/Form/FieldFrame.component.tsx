import type { ReactNode } from 'react';

import type { FieldFrameProps } from '@typeDefs/components/Common/Form.component.type';
import { LABEL_CLASS } from '@constants/Common/ui/form.constants';
import { cn } from '@utils/cn';

/** Label, control, then the hint or the error. `id` ties the label to the control. */
export const FieldFrame = ({
  id,
  label,
  hint,
  error,
  optional,
  className,
  children,
}: FieldFrameProps & { id: string; children: ReactNode }) => (
  <div className={cn('space-y-1', className)}>
    {label && (
      <FieldLabel htmlFor={id} optional={optional}>
        {label}
      </FieldLabel>
    )}
    {children}
    {error ? (
      <p id={`${id}-error`} className='text-xs text-red-600'>
        {error}
      </p>
    ) : (
      hint && (
        <p id={`${id}-hint`} className='text-xs text-slate-500'>
          {hint}
        </p>
      )
    )}
  </div>
);

export const FieldLabel = ({
  htmlFor,
  optional,
  children,
}: {
  htmlFor: string;
  optional?: boolean;
  children: ReactNode;
}) => (
  <label htmlFor={htmlFor} className={LABEL_CLASS}>
    {children}
    {optional && <span className='font-normal text-slate-400'> (optional)</span>}
  </label>
);
