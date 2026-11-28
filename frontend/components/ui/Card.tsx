import React from 'react';
import { cn } from '@/lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'bordered' | 'glass';
}

export const Card: React.FC<CardProps> = ({
  className,
  children,
  variant = 'default',
  ...props
}) => {
  const variantStyles = {
    default: 'bg-white border border-slate-200 shadow-card',
    bordered: 'bg-slate-50 border border-slate-200',
    glass: 'bg-white/80 backdrop-blur-md border border-slate-200/60 shadow-soft',
  };

  return (
    <div
      className={cn('rounded-xl p-6 transition-all duration-200', variantStyles[variant], className)}
      {...props}
    >
      {children}
    </div>
  );
};
