export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="animate-pulse space-y-6">
      <div className="h-8 w-48 rounded-lg bg-line" />
      <div className="h-28 rounded-xl bg-line/70" />
      <div className="h-72 rounded-xl bg-line/70" />
    </div>
  );
}
