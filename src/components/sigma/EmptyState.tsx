import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { GlassCard } from '@/components/sigma/GlassCard';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <GlassCard className={cn('relative overflow-hidden px-6 py-14 text-center sm:py-16', className)}>
      <div aria-hidden="true" className="absolute left-1/2 top-0 h-40 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-3xl" />
      <div className="relative mx-auto flex max-w-md flex-col items-center">
        <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-sigma-cyan">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </span>
        <h2 className="font-display text-xl font-semibold tracking-tight text-foreground">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
        {action && <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{action}</div>}
      </div>
    </GlassCard>
  );
}
