'use client';
import { DialogFrame, type DialogFrameProps } from './dialog-frame';
export function Drawer(props: Omit<DialogFrameProps, 'placement'>) {
  return <DialogFrame {...props} placement="right" />;
}
