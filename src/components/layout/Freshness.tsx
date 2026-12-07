"use client";

import { WifiOff } from "lucide-react";
import { useEffect, useState } from "react";

const LATE_MS = 4 * 3_600_000;

export function Freshness({ generatedAt }: { generatedAt: string }) {
  const [late, setLate] = useState(false);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const check = () => {
      setLate(Date.now() - Date.parse(generatedAt) > LATE_MS);
      setOffline(!navigator.onLine);
    };
    check();
    window.addEventListener("online", check);
    window.addEventListener("offline", check);
    return () => {
      window.removeEventListener("online", check);
      window.removeEventListener("offline", check);
    };
  }, [generatedAt]);

  if (offline)
    return (
      <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-sand px-3 py-1.5 text-[13px]">
        <WifiOff size={14} aria-hidden /> Offline — showing the last data you saw
      </p>
    );
  if (late)
    return (
      <p role="status" className="mt-4 rounded-xl border border-warning/40 bg-warning/10 px-4 py-2 text-[13px]">
        Data is a little late. Showing the last good update while we fetch fresh numbers.
      </p>
    );
  return null;
}
