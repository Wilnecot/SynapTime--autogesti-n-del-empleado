import { HTMLAttributes } from 'react';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'default';
}

export function Badge({ variant = 'default', children, className = '', ...props }: BadgeProps) {
  const variants = {
    success: 'bg-primary-100 text-primary-800 border border-primary-200',
    warning: 'bg-accent-100 text-accent-800 border border-accent-200',
    danger: 'bg-red-100 text-red-800 border border-red-200',
    info: 'bg-blue-100 text-blue-800 border border-blue-200',
    default: 'bg-neutral-200 text-neutral-700 border border-neutral-300'
  };

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
