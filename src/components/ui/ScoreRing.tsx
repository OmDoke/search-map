import { LABEL_COLOR, LABEL_TEXT } from "@/lib/labels";
import type { Label } from "@/lib/types";

export function ScoreRing({ score, label, size = 44 }: { score: number; label: Label; size?: number }) {
  const stroke = size > 80 ? 8 : size > 50 ? 5 : 4;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <span
      className="relative inline-grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
      role="img"
      aria-label={`Weekend Score ${score} of 100, ${LABEL_TEXT[label]}`}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-hairline)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={LABEL_COLOR[label]}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${(c * score) / 100} ${c}`}
        />
      </svg>
      <span
        className="tabular absolute font-semibold"
        style={{ fontSize: size > 80 ? size * 0.3 : size * 0.32 }}
        aria-hidden
      >
        {score}
      </span>
    </span>
  );
}
