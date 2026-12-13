import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { OrbitalAvatar } from '@/components/sigma/OrbitalAvatar';
import { cn } from '@/lib/utils';
import type { SigmaUser } from '@/types/sigma';

export interface CreatorCardProps {
  user: SigmaUser;
  live?: boolean;
  subtitle?: string;
  index?: number;
  className?: string;
}

/** Compact glass identity card for creator discovery. */
export function CreatorCard({ user, live = false, subtitle, index = 0, className }: CreatorCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.035, 0.3), duration: 0.4 }}
      className={cn('h-full', className)}
    >
      <Link
        to={live ? `/watch/${user.username}` : `/channel/${user.username}`}
        className="sigma-glass group relative flex h-full w-full flex-col items-center overflow-hidden rounded-[1.5rem] px-4 py-6 text-center transition-all duration-300 hover:-translate-y-1 hover:sigma-glow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div aria-hidden="true" className="absolute inset-x-8 top-0 h-20 rounded-full bg-primary/10 blur-2xl transition-opacity group-hover:opacity-100" />
        <ArrowUpRight className="absolute right-4 top-4 h-4 w-4 text-muted-foreground opacity-40 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sigma-cyan group-hover:opacity-100" />
        <OrbitalAvatar user={user} size="lg" live={live} />
        <div className="relative mt-3 w-full min-w-0">
          <h3 className="truncate font-display text-sm font-semibold text-foreground">{user.display_name}</h3>
          <p className="mt-1 truncate text-xs text-muted-foreground">{subtitle ?? `@${user.username}`}</p>
        </div>
        <span className="relative mt-4 rounded-lg border border-border/60 bg-secondary/45 px-3 py-1.5 text-[10px] font-semibold text-muted-foreground transition-colors group-hover:border-primary/25 group-hover:text-foreground">
          {live ? 'Watch live' : 'View channel'}
        </span>
      </Link>
    </motion.article>
  );
}
