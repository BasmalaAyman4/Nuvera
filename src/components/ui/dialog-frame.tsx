'use client';
import type { ReactNode } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { Button } from './button';
import { cn } from '@/lib/utils';
export type DialogFrameProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
  placement?: 'center' | 'right';
};
export function DialogFrame({
  open,
  onOpenChange,
  title,
  description,
  children,
  className,
  placement = 'center',
}: DialogFrameProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs" />
        <Dialog.Content
          {...(!description ? { 'aria-describedby': undefined } : {})}
          className={cn(
            'fixed z-50 flex flex-col border border-border bg-white p-6 shadow-2xl',
            placement === 'right'
              ? 'inset-y-0 right-0 w-full max-w-lg'
              : 'left-1/2 top-1/2 max-h-[90vh] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-2xl sm:p-8',
            className,
          )}
        >
          <div className="mb-5 flex items-start justify-between gap-4 border-b border-border pb-4">
            <div>
              <Dialog.Title className="text-xl font-semibold">
                {title}
              </Dialog.Title>
              {description && (
                <Dialog.Description className="mt-2 text-sm text-muted-foreground">
                  {description}
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close asChild>
              <Button variant="ghost" className="p-2" aria-label="Close dialog">
                <X size={20} />
              </Button>
            </Dialog.Close>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
