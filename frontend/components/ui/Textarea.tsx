import React from 'react';
import { cn } from '@/lib/utils';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  maxCharacters?: number;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, error, maxCharacters, value, ...props }, ref) => {
    const currentLength = typeof value === 'string' ? value.length : 0;

    return (
      <div className="w-full space-y-1.5">
        <div className="flex items-center justify-between">
          {label && (
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
              {label}
            </label>
          )}
          {maxCharacters && (
            <span
              className={cn(
                'text-xs font-mono',
                currentLength > maxCharacters ? 'text-rose-500 font-bold' : 'text-slate-500'
              )}
            >
              {currentLength} / {maxCharacters} chars
            </span>
          )}
        </div>
        <textarea
          ref={ref}
          value={value}
          className={cn(
            'w-full bg-white border border-slate-300 text-slate-900 placeholder-slate-400 rounded-lg text-sm p-4 transition-colors duration-200 focus:outline-none focus:border-secondary focus:ring-1 focus:ring-secondary disabled:opacity-50 min-h-[140px] resize-y',
            error && 'border-rose-500 focus:border-rose-500 focus:ring-rose-500',
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-rose-500 mt-1">{error}</p>}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';
