import { Minus, TrendingDown, TrendingUp } from "lucide-react";

export function Trend({ growth }: { growth: number | null }) {
  if (growth === null) return <span className="text-[12px] text-muted">—</span>;
  const pct = Math.round(growth * 100);
  if (Math.abs(pct) < 3)
    return (
      <span className="tabular inline-flex items-center gap-1 text-[12px] text-muted">
        <Minus size={13} aria-hidden /> flat
      </span>
    );
  const up = pct > 0;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <span className={`tabular inline-flex items-center gap-1 text-[12px] font-medium ${up ? "text-success" : "text-danger"}`}>
      <Icon size={13} aria-hidden />
      {up ? "+" : ""}
      {pct}%
    </span>
  );
}
