import React from 'react';
import { cn, getStatusBadgeStyle } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status?: string;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
}

export const Badge: React.FC<BadgeProps> = ({
  className,
  children,
  status,
  variant,
  ...props
}) => {
  if (status) {
    const style = getStatusBadgeStyle(status);
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border uppercase tracking-wider',
          style.bg,
          style.text,
          style.border,
          className
        )}
        {...props}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-current animate-pulse-subtle" />
        {children || status.replace(/_/g, ' ')}
      </span>
    );
  }

  const variants = {
    default: 'bg-slate-100 text-slate-600 border-slate-200',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    danger: 'bg-rose-50 text-rose-700 border-rose-200',
    info: 'bg-blue-50 text-blue-700 border-blue-200',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        variants[variant || 'default'],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
