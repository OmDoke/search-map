import { ImageResponse } from "next/og";
import { getPlace, placeViews, snapshot } from "@/lib/data";
import { formatDay } from "@/lib/dates";
import { LABEL_TEXT } from "@/lib/labels";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Weekend Score";

export function generateStaticParams() {
  return placeViews.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const p = getPlace((await params).slug);
  const color = p?.label === "high" ? "#E8761E" : p?.label === "medium" ? "#D9A406" : "#6F6A62";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#FAF8F4", padding: 72, color: "#14110F" }}>
        <div style={{ display: "flex", fontSize: 28, color: "#0F4D3A", letterSpacing: 2 }}>
          WEEKEND MAP · {formatDay(snapshot.weekend.sat).toUpperCase()} – {formatDay(snapshot.weekend.sun).toUpperCase()}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 112, lineHeight: 1 }}>{p?.name ?? "Maharashtra"}</div>
            <div style={{ fontSize: 36, color: "#6F6A62", marginTop: 16 }}>{p ? `${LABEL_TEXT[p.label]} this weekend` : ""}</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 240, height: 240, borderRadius: 999, border: `18px solid ${color}`, fontSize: 96, fontWeight: 700 }}>
            {p?.score ?? 0}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 24, color: "#6F6A62" }}>Estimated Weekend Score · weather · 1-day plan</div>
      </div>
    ),
    size,
  );
}
