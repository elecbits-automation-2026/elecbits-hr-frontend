import type {
  InputHTMLAttributes,
  ReactNode,
  Ref,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';

/** What every labelled field shares: the label, a hint and the error shown under it. */
export type FieldFrameProps = {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Marks the label with "(optional)"; required fields carry no mark. */
  optional?: boolean;
  className?: string;
};

export type InputFieldProps = FieldFrameProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, 'className'> & {
    inputClassName?: string;
    ref?: Ref<HTMLInputElement>;
  };

export type SelectFieldProps = FieldFrameProps &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className'> & {
    selectClassName?: string;
    ref?: Ref<HTMLSelectElement>;
    options?: readonly { value: string; label: string }[];
    /** First, empty option such as "Choose…". */
    placeholder?: string;
  };

export type TextareaFieldProps = FieldFrameProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'> & {
    textareaClassName?: string;
    ref?: Ref<HTMLTextAreaElement>;
  };

/** A checkbox or radio with its label beside it. With no `label`, pass `aria-label`. */
export type ChoiceFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & {
  label?: ReactNode;
  hint?: ReactNode;
};
