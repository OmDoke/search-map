"use client";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="py-24 text-center">
      <h1 className="font-display text-[44px]">Data is a little late</h1>
      <p className="mt-2 text-muted">Something went wrong loading this page. Please try again in a moment.</p>
      <button type="button" onClick={reset} className="mt-6 h-11 rounded-xl bg-forest px-5 text-[14px] font-medium text-white">
        Try again
      </button>
    </div>
  );
}
