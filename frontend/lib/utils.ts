import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTimeRemaining(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

export function formatTimestamp(isoString?: string): string {
  if (!isoString) return 'N/A';
  try {
    const date = new Date(isoString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

export function getStatusBadgeStyle(status: string): { bg: string; text: string; border: string } {
  switch (status) {
    case 'ACTIVE':
    case 'UP':
    case 'COMPLETED':
    case 'REGISTERED':
      return {
        bg: 'bg-emerald-500/10 dark:bg-emerald-950/40',
        text: 'text-emerald-500 dark:text-emerald-400',
        border: 'border-emerald-500/20 dark:border-emerald-800/40',
      };
    case 'AI_EVALUATED':
    case 'EVALUATING':
    case 'IN_PROGRESS':
    case 'UPCOMING':
      return {
        bg: 'bg-amber-500/10 dark:bg-amber-950/40',
        text: 'text-amber-500 dark:text-amber-400',
        border: 'border-amber-500/20 dark:border-amber-800/40',
      };
    case 'MANUALLY_REVIEWED':
    case 'SUBMITTED':
      return {
        bg: 'bg-blue-500/10 dark:bg-blue-950/40',
        text: 'text-blue-500 dark:text-blue-400',
        border: 'border-blue-500/20 dark:border-blue-800/40',
      };
    case 'DOWN':
    case 'ERROR':
    case 'UNREGISTERED':
      return {
        bg: 'bg-rose-500/10 dark:bg-rose-950/40',
        text: 'text-rose-500 dark:text-rose-400',
        border: 'border-rose-500/20 dark:border-rose-800/40',
      };
    default:
      return {
        bg: 'bg-slate-500/10 dark:bg-slate-800/40',
        text: 'text-slate-400',
        border: 'border-slate-700/40',
      };
  }
}
