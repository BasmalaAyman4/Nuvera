'use client';
import DOMPurify from 'dompurify';
import { useSyncExternalStore } from 'react';
const subscribe = () => () => {};
export function RichText({
  html,
  dir = 'ltr',
}: {
  html: string;
  dir?: 'ltr' | 'rtl';
}) {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return (
    <div
      dir={dir}
      className="prose max-w-none text-sm leading-7"
      dangerouslySetInnerHTML={{
        __html: hydrated
          ? DOMPurify.sanitize(html, { USE_PROFILES: { html: true } })
          : '',
      }}
    />
  );
}
