import { Eye } from 'lucide-react';
import { cn } from '@/lib/utils';

export function formatViewerCount(count: number): string {
  if (count >= 1_000_000) return `${(count / 1_000_000).toFixed(1)}M`;
  if (count >= 1_000) return `${(count / 1_000).toFixed(1)}K`;
  return count.toString();
}

export function LiveBadge({ className, label = 'LIVE' }: { className?: string; label?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg border border-destructive/30 bg-destructive px-2 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-destructive-foreground shadow-lg',
        className,
      )}
    >
      <span className="relative flex h-1.5 w-1.5">
        <span className="absolute inline-flex h-full w-full animate-sigma-pulse-ring rounded-full bg-destructive-foreground/70" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-destructive-foreground" />
      </span>
      {label}
    </span>
  );
}

export function ViewerCount({ count, className }: { count: number; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-lg border border-border/30 bg-background/75 px-2 py-1 text-[10px] font-semibold text-foreground shadow-lg backdrop-blur-xl',
        className,
      )}
    >
      <Eye className="h-3 w-3" />
      {formatViewerCount(count)}
    </span>
  );
}
