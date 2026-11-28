import React from 'react';
import { cn } from '@/lib/utils';

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number; // 0 - 100
  size?: 'sm' | 'md' | 'lg';
  color?: 'blue' | 'emerald' | 'amber' | 'rose';
}

export const Progress: React.FC<ProgressProps> = ({
  value,
  size = 'md',
  color = 'blue',
  className,
  ...props
}) => {
  const percentage = Math.min(100, Math.max(0, value));

  const heights = {
    sm: 'h-1.5',
    md: 'h-2.5',
    lg: 'h-4',
  };

  const colors = {
    blue: 'bg-secondary',
    emerald: 'bg-success',
    amber: 'bg-warning',
    rose: 'bg-destructive',
  };

  return (
    <div
      className={cn('w-full bg-slate-100 rounded-full overflow-hidden', heights[size], className)}
      {...props}
    >
      <div
        className={cn('h-full rounded-full transition-all duration-300 ease-out', colors[color])}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};
