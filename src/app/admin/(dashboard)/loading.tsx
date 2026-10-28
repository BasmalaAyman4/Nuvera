export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="space-y-5 animate-pulse">
      <div className="h-10 w-64 rounded-xl bg-muted" />
      <div className="h-56 rounded-2xl bg-muted" />
    </div>
  );
}
