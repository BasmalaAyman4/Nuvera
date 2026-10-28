'use client';
import { Button } from '@/components/ui/button';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section
      role="alert"
      className="rounded-2xl border border-border bg-white p-8"
    >
      <h1 className="text-xl font-semibold">This page is unavailable.</h1>
      <p className="my-4 text-sm text-muted-foreground">
        Check your permissions and connection, then try again.
      </p>
      <Button onClick={reset}>Try again</Button>
    </section>
  );
}
