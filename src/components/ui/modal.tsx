'use client';
import { DialogFrame, type DialogFrameProps } from './dialog-frame';
const sizes = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-xl',
  xl: 'max-w-2xl',
  '2xl': 'max-w-3xl',
  '3xl': 'max-w-4xl',
  '4xl': 'max-w-5xl',
  '5xl': 'max-w-6xl',
  full: 'max-w-[95vw]',
};
import { cn } from '@/lib/utils';
export type ModalProps = Omit<DialogFrameProps, 'placement'> & {
  size?: keyof typeof sizes;
};
export function Modal({ size = '2xl', className, ...props }: ModalProps) {
  return <DialogFrame {...props} className={cn(sizes[size], className)} />;
}
