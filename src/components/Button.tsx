import { Link } from 'react-router-dom';
import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from 'react';
import { cn } from '../lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'inverse' | 'outline-inverse';
type Size = 'sm' | 'md' | 'lg';

const base =
  'inline-flex items-center justify-center gap-2 rounded-2xl font-semibold whitespace-nowrap transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-55';

const variants: Record<Variant, string> = {
  primary:
    'bg-brand-600 text-white shadow-[0_12px_28px_-14px_rgba(52,121,155,0.65)] hover:-translate-y-0.5 hover:bg-brand-700 hover:shadow-[0_18px_34px_-16px_rgba(52,121,155,0.7)] active:translate-y-0',
  secondary:
    'border border-navy/15 bg-surface text-navy hover:-translate-y-0.5 hover:border-brand-600/40 hover:bg-sand active:translate-y-0',
  ghost: 'text-navy hover:bg-sand',
  inverse:
    'bg-sand text-navy shadow-[0_14px_30px_-16px_rgba(0,0,0,0.55)] hover:-translate-y-0.5 hover:bg-surface active:translate-y-0',
  'outline-inverse':
    'border border-white/25 bg-white/5 text-white hover:-translate-y-0.5 hover:bg-white/10 active:translate-y-0',
};

const sizes: Record<Size, string> = {
  sm: 'h-10 px-4 text-[13px]',
  md: 'h-11 px-5 text-sm',
  lg: 'h-12 px-6 text-[15px]',
};

type CommonProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
};

type ButtonProps = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>;

export function Button({
  variant = 'primary',
  size = 'md',
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    >
      {children}
    </button>
  );
}

type ButtonLinkProps = CommonProps & {
  to?: string;
  href?: string;
  target?: string;
  rel?: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
  'aria-label'?: string;
  title?: string;
};

export function ButtonLink({
  to,
  href,
  variant = 'primary',
  size = 'md',
  className,
  children,
  target,
  rel,
  onClick,
  ...props
}: ButtonLinkProps) {
  const classes = cn(base, variants[variant], sizes[size], className);

  if (to) {
    return (
      <Link to={to} className={classes} onClick={onClick} target={target} rel={rel} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <a href={href} className={classes} onClick={onClick} target={target} rel={rel} {...props}>
      {children}
    </a>
  );
}
