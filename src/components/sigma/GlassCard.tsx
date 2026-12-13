import { forwardRef, HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  solid?: boolean;
}

/** Central glass treatment for the Sigma design system. */
export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ className, interactive = false, solid = false, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'rounded-[1.5rem]',
        solid ? 'sigma-glass-strong' : 'sigma-glass',
        interactive && 'sigma-sheen transition-all duration-300 hover:-translate-y-1 hover:sigma-glow',
        className,
      )}
      {...props}
    />
  ),
);
GlassCard.displayName = 'GlassCard';
