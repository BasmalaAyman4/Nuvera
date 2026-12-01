import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

export function StepIndicator({
  steps,
  currentStep,
}: {
  steps: readonly string[];
  currentStep: number;
}) {
  return (
    <nav aria-label="Form progress">
      <ol className="grid gap-3 sm:grid-cols-3">
        {steps.map((label, index) => (
          <li
            key={label}
            aria-current={index === currentStep ? 'step' : undefined}
            className={cn(
              'flex items-center gap-3 rounded-xl border p-3 text-sm',
              index === currentStep
                ? 'border-primary bg-primary/5 font-semibold text-primary'
                : 'border-border text-muted-foreground',
            )}
          >
            <span
              className={cn(
                'flex size-7 shrink-0 items-center justify-center rounded-full text-xs',
                index <= currentStep
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted',
              )}
            >
              {index < currentStep ? (
                <Check size={14} aria-label="Visited" />
              ) : (
                index + 1
              )}
            </span>
            {label}
          </li>
        ))}
      </ol>
    </nav>
  );
}
