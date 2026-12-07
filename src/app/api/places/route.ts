import { placeViews, snapshot } from "@/lib/data";

export function GET() {
  return Response.json(
    {
      generatedAt: snapshot.generatedAt,
      weekend: snapshot.weekend,
      places: placeViews.map(({ slug, name, mr, category, lat, lng, score, label, signalsUsed, weekGrowth }) => ({
        slug, name, mr, category, lat, lng, score, label, signalsUsed, weekGrowth, estimated: true,
      })),
    },
    { headers: { "Cache-Control": "public, s-maxage=900, stale-while-revalidate=3600" } },
  );
}
