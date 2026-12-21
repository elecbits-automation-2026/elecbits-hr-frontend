import { cva, type VariantProps } from 'class-variance-authority';
import type { ButtonHTMLAttributes } from 'react';

import { cn } from '@utils/cn';

/**
 * shadcn-style primitive (base-nova). Colours come from the app palette (`brand-*`, `slate-*`,
 * `bg-white`), which the dark theme remaps, so there are no `dark:` variants here. Feature code
 * uses the brand skin in `components/Common/Buttons`, not this file directly.
 */
export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-md text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      variant: {
        primary: 'bg-brand-600 font-medium text-white hover:bg-brand-500',
        secondary: 'border border-slate-300 text-slate-600 hover:bg-slate-50',
        danger: 'bg-red-600 font-medium text-white hover:bg-red-500',
        ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-800',
        link: 'text-brand-600 hover:text-brand-500',
        dangerLink: 'text-red-600 hover:text-red-500',
        success: 'bg-green-700 font-medium text-white hover:bg-green-600',
        dangerOutline: 'border border-red-300 text-red-700 hover:bg-red-50',
        subtleLink: 'text-slate-500 hover:text-slate-800',
        icon: 'text-slate-500 hover:bg-slate-100 hover:text-slate-800',
        row: 'w-full justify-start text-left hover:bg-slate-50',
        tab: 'font-medium',
        tabActive: 'bg-brand-600 font-medium text-white',
        unstyled: '',
      },
      size: {
        sm: 'px-3 py-1 text-xs',
        md: 'px-4 py-2',
        lg: 'px-5 py-2.5',
        inline: 'p-0',
        icon: 'h-8 w-8 p-0',
        none: '',
      },
    },
    compoundVariants: [
      { variant: 'link', className: 'p-0' },
      { variant: 'dangerLink', className: 'p-0' },
      { variant: 'subtleLink', className: 'p-0' },
      { variant: 'tab', className: 'bg-slate-100 text-slate-600 hover:bg-slate-200' },
    ],
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants>;

export const Button = ({ className, variant, size, type = 'button', ...props }: ButtonProps) => (
  <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />
);
