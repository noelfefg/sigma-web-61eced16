import { HTMLAttributes, InputHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils';

/** Glass input shell used by Sigma search and composers. */
export function InputGroup({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex h-11 w-full items-center gap-2.5 rounded-2xl border border-border/70 bg-secondary/45 px-3.5 shadow-sm backdrop-blur-xl transition-all focus-within:border-primary/50 focus-within:bg-secondary/65 focus-within:ring-4 focus-within:ring-primary/10',
        className,
      )}
      {...props}
    />
  );
}

export function InputGroupAddon({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn('flex shrink-0 items-center text-muted-foreground', className)} {...props} />;
}

export const InputGroupInput = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/80',
        className,
      )}
      {...props}
    />
  ),
);
InputGroupInput.displayName = 'InputGroupInput';
