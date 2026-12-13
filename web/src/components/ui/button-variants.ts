import { cva, type VariantProps } from 'class-variance-authority';

export const buttonVariants = cva(
  'inline-flex shrink-0 select-none items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary: 'bg-accent text-accent-ink hover:bg-accent-strong',
        secondary: 'border border-line-strong bg-raised text-fg hover:border-fg-subtle/60 hover:bg-overlay',
        ghost: 'text-fg-muted hover:bg-hover hover:text-fg',
        danger: 'border border-danger/35 text-danger hover:bg-danger-soft',
        'danger-solid': 'bg-danger-strong text-white hover:brightness-110',
        link: 'h-auto px-0 text-accent underline-offset-4 hover:underline',
      },
      size: {
        sm: 'h-8 px-3 text-small',
        md: 'h-9 px-3.5 text-ui',
        lg: 'h-10 px-4 text-ui',
        icon: 'size-9',
        'icon-sm': 'size-8',
      },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  },
);
export type ButtonVariants = VariantProps<typeof buttonVariants>;
