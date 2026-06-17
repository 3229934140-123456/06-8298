import { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/utils';
import type { BadgeVariant } from '../../types';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  dot?: boolean;
  size?: 'sm' | 'md';
  children: ReactNode;
}

const variantClasses: Record<BadgeVariant, string> = {
  primary: 'bg-primary-100 text-primary-700',
  success: 'bg-green-100 text-green-700',
  warning: 'bg-amber-100 text-amber-700',
  danger: 'bg-red-100 text-red-700',
  secondary: 'bg-gray-100 text-gray-700',
  outline: 'bg-transparent border border-gray-300 text-gray-600',
};

const sizeClasses = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-2.5 py-1 text-sm',
};

export const Badge = ({
  className,
  variant = 'secondary',
  dot,
  size = 'md',
  children,
  ...props
}: BadgeProps) => {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center font-medium rounded-full transition-colors',
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full mr-1.5',
            variant === 'success' ? 'bg-green-500' :
              variant === 'warning' ? 'bg-amber-500' :
                variant === 'danger' ? 'bg-red-500' :
                  variant === 'primary' ? 'bg-primary-500' : 'bg-gray-500'
          )}
        />
      )}
      {children}
    </span>
  );
};
