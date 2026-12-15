import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

type Variant = 'primary' | 'ink' | 'ghost';

const base =
  'group/btn relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-[0.9375rem] font-medium tracking-[-0.01em] transition-[background-color,color,border-color,transform] duration-300 ease-[var(--ease-out-quint)] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60';

const sizes = {
  md: 'h-11 pl-5 pr-4',
  lg: 'h-13 pl-6 pr-5 text-base',
  sm: 'h-9 pl-4 pr-3 text-sm',
};

const variants: Record<Variant, string> = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover',
  ink: 'bg-ink text-paper hover:bg-accent hover:text-on-accent',
  ghost: 'border border-line-strong text-ink hover:border-ink',
};

function Arrow() {
  return (
    <span
      aria-hidden="true"
      className="relative inline-flex h-5 w-5 items-center justify-center overflow-hidden"
    >
      <ArrowUpRight className="h-4 w-4 transition-transform duration-500 ease-[var(--ease-out-quint)] group-hover/btn:translate-x-[140%] group-hover/btn:-translate-y-[140%]" />
      <ArrowUpRight className="absolute h-4 w-4 -translate-x-[140%] translate-y-[140%] transition-transform duration-500 ease-[var(--ease-out-quint)] group-hover/btn:translate-x-0 group-hover/btn:translate-y-0" />
    </span>
  );
}

export function ButtonLink({
  to,
  href,
  variant = 'primary',
  size = 'md',
  arrow = true,
  className = '',
  children,
  external,
  onClick,
  ariaLabel,
}: {
  to?: string;
  href?: string;
  variant?: Variant;
  size?: keyof typeof sizes;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
  external?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}) {
  const cls = `${base} ${sizes[size]} ${variants[variant]} ${arrow ? '' : 'pr-5'} ${className}`;
  const inner = (
    <>
      <span>{children}</span>
      {arrow && <Arrow />}
    </>
  );
  if (to) {
    return (
      <Link to={to} className={cls} onClick={onClick} aria-label={ariaLabel}>
        {inner}
      </Link>
    );
  }
  return (
    <a
      href={href}
      className={cls}
      onClick={onClick}
      aria-label={ariaLabel}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {inner}
    </a>
  );
}

export function SubmitButton({
  children,
  disabled,
  className = '',
}: {
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button type="submit" disabled={disabled} className={`${base} ${sizes.lg} ${variants.primary} ${className}`}>
      <span>{children}</span>
      <Arrow />
    </button>
  );
}
