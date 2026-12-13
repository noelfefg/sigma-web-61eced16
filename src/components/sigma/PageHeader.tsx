import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  eyebrow: string;
  title: string;
  description: string;
  icon: LucideIcon;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({ eyebrow, title, description, icon: Icon, actions, className }: PageHeaderProps) {
  return (
    <header className={cn('flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between', className)}>
      <div className="flex items-center gap-4">
        <span className="sigma-glass flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sigma-cyan shadow-sm sm:h-14 sm:w-14">
          <Icon className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
        </span>
        <div>
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.22em] text-sigma-cyan">{eyebrow}</p>
          <h1 className="font-display text-2xl font-bold tracking-[-0.04em] text-foreground sm:text-3xl">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{description}</p>
        </div>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}
