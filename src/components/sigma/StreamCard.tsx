import { Link } from 'react-router-dom';
import { ArrowUpRight, Video } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { LiveBadge, ViewerCount } from '@/components/sigma/LiveBadge';
import { OrbitalAvatar } from '@/components/sigma/OrbitalAvatar';
import type { SigmaStream } from '@/types/sigma';

export interface StreamCardProps {
  stream: SigmaStream;
  featured?: boolean;
  index?: number;
  className?: string;
}

/** Immersive glass media card used across Discover and live listings. */
export function StreamCard({ stream, featured = false, index = 0, className }: StreamCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: Math.min(index * 0.035, 0.35), duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      layout
      className={className}
    >
      <Link
        to={`/watch/${stream.profiles.username}`}
        className="group block rounded-[1.6rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        aria-label={`Watch ${stream.title} by ${stream.profiles.display_name}`}
      >
        <div className="sigma-glass sigma-sheen overflow-hidden rounded-[1.6rem] p-1.5 transition-all duration-300 group-hover:-translate-y-1 group-hover:sigma-glow">
          <div className={cn('relative overflow-hidden rounded-[1.2rem] bg-secondary', featured ? 'aspect-video' : 'aspect-[16/10]')}>
            {stream.thumbnail_url ? (
              <img
                src={stream.thumbnail_url}
                alt=""
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
            ) : (
              <div className="sigma-hero flex h-full w-full items-center justify-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-border/70 bg-card/50 text-muted-foreground">
                  <Video className="h-7 w-7" />
                </span>
              </div>
            )}

            <div className="absolute left-3 top-3 flex items-center gap-2">
              <LiveBadge />
              <ViewerCount count={stream.viewer_count} />
            </div>
          </div>

          <div className={cn('flex items-center gap-3 px-2.5 py-3.5 sm:px-3', featured && 'sm:px-4 sm:py-5')}>
            <OrbitalAvatar user={stream.profiles} size={featured ? 'md' : 'sm'} live />
            <div className="min-w-0 flex-1">
              <h3 className={cn('truncate font-display font-semibold tracking-[-0.02em] text-foreground', featured ? 'text-lg sm:text-xl' : 'text-sm sm:text-[15px]')}>
                {stream.title}
              </h3>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {stream.profiles.display_name}
                {stream.categories?.name ? <><span className="mx-1.5 opacity-50">·</span>{stream.categories.name}</> : null}
              </p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-secondary/50 text-muted-foreground transition-all group-hover:border-primary/30 group-hover:bg-primary/10 group-hover:text-sigma-cyan">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>
        </div>
      </Link>
    </motion.article>
  );
}
