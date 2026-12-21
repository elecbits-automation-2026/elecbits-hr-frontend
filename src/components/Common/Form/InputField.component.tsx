import { useId } from 'react';

import { FieldFrame } from '@components/Common/Form/FieldFrame.component';
import { CONTROL_CLASS, ERROR_CONTROL_CLASS } from '@constants/Common/ui/form.constants';
import type { InputFieldProps } from '@typeDefs/components/Common/Form.component.type';
import { cn } from '@utils/cn';
import { describedBy } from '@utils/form';

/** A labelled input with its hint or error. */
const InputField = ({
  label,
  hint,
  error,
  optional,
  className,
  inputClassName,
  id,
  ...props
}: InputFieldProps) => {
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
      <input
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, error, hint)}
        className={cn(CONTROL_CLASS, error && ERROR_CONTROL_CLASS, inputClassName)}
        {...props}
      />
    </FieldFrame>
  );
};

export default InputField;
