import { cn } from '@/lib/utils';

export function WaveEdge({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1440 100"
      preserveAspectRatio="none"
      className={cn(
        'pointer-events-none block h-12 w-full fill-current',
        className,
      )}
    >
      <path d="M0 38C180 125 330 6 580 28S990 108 1190 55S1375 20 1440 42V100H0Z" />
    </svg>
  );
}
