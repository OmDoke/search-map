export function MapSkeleton() {
  return (
    <div className="relative grid h-full w-full place-items-center bg-[#f3eee4]" aria-busy="true" aria-label="Loading map">
      <div className="skeleton absolute inset-6 rounded-[28px] opacity-60" />
      <p className="relative text-[13px] text-muted">Loading map…</p>
    </div>
  );
}
