import { useId } from 'react';

import { FieldFrame } from '@components/Common/Form/FieldFrame.component';
import { CONTROL_CLASS, ERROR_CONTROL_CLASS } from '@constants/Common/ui/form.constants';
import type { SelectFieldProps } from '@typeDefs/components/Common/Form.component.type';
import { cn } from '@utils/cn';
import { describedBy } from '@utils/form';

/** A labelled native select. Pass `options`, or <option> children for custom groups. */
const SelectField = ({
  label,
  hint,
  error,
  optional,
  className,
  selectClassName,
  options,
  placeholder,
  children,
  id,
  ...props
}: SelectFieldProps) => {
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
      <select
        id={fieldId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, error, hint)}
        className={cn(CONTROL_CLASS, error && ERROR_CONTROL_CLASS, selectClassName)}
        {...props}
      >
        {placeholder !== undefined && <option value=''>{placeholder}</option>}
        {options?.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
        {children}
      </select>
    </FieldFrame>
  );
};

export default SelectField;
