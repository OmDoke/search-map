import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <h1 className="font-display text-[48px]">This place isn&apos;t on our map</h1>
      <p className="mt-2 text-muted">Try the search above, or go back to this weekend&apos;s map.</p>
      <Link href="/" className="mt-6 inline-flex h-11 items-center rounded-xl bg-forest px-5 text-[14px] font-medium text-white">
        Back to the map
      </Link>
    </div>
  );
}
