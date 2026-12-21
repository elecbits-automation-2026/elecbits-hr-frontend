import { useId } from 'react';

import { FieldFrame } from '@components/Common/Form/FieldFrame.component';
import { CONTROL_CLASS, ERROR_CONTROL_CLASS } from '@constants/Common/ui/form.constants';
import type { TextareaFieldProps } from '@typeDefs/components/Common/Form.component.type';
import { cn } from '@utils/cn';
import { describedBy } from '@utils/form';

/** A labelled textarea with its hint or error. */
const TextareaField = ({
  label,
  hint,
  error,
  optional,
  className,
  textareaClassName,
  id,
  rows = 3,
  ...props
}: TextareaFieldProps) => {
  const auto = useId();
  const fieldId = id ?? auto;
  return (
    <FieldFrame
      id={fieldId}
      label={label}
      hint={hint}
      error={error}
      optional={optional}
      className={className}
    >
      <textarea
        id={fieldId}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, error, hint)}
        className={cn(CONTROL_CLASS, error && ERROR_CONTROL_CLASS, textareaClassName)}
        {...props}
      />
    </FieldFrame>
  );
};

export default TextareaField;
