'use client';
import { Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function QuantityStepper({
  value,
  max,
  onChange,
  locale,
  label,
  disabled = false,
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
  locale: string;
  label?: string;
  disabled?: boolean;
}) {
  const ar = locale === 'ar';
  const name = label ?? (ar ? 'الكمية' : 'Quantity');
  return (
    <div
      role="group"
      aria-label={name}
      className="inline-flex min-h-12 items-center rounded-xl border border-primary/25 bg-white/60"
      dir="ltr"
    >
      <Button
        variant="ghost"
        className="size-11 p-0"
        aria-label={`${ar ? 'تقليل' : 'Decrease'} ${name}`}
        disabled={disabled || value <= 1}
        onClick={() => onChange(Math.max(1, value - 1))}
      >
        <Minus size={16} aria-hidden="true" />
      </Button>
      <output
        aria-label={name}
        aria-live="polite"
        className="min-w-8 text-center text-sm font-semibold tabular-nums"
      >
        {value}
      </output>
      <Button
        variant="ghost"
        className="size-11 p-0"
        aria-label={`${ar ? 'زيادة' : 'Increase'} ${name}`}
        disabled={disabled || value >= Math.min(max, 99)}
        onClick={() => onChange(Math.min(max, 99, value + 1))}
      >
        <Plus size={16} aria-hidden="true" />
      </Button>
    </div>
  );
}
