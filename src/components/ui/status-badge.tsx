import { cn } from '@/lib/utils';
export function StatusBadge({
  active,
  className,
}: {
  active: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold',
        active
          ? 'border-primary/20 bg-primary/10 text-primary'
          : 'border-border bg-muted text-muted-foreground',
        className,
      )}
    >
      {active ? 'Active' : 'Inactive'}
    </span>
  );
}
