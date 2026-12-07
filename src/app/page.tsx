import { Explorer } from "@/components/explore/Explorer";
import { Bento } from "@/components/home/Bento";
import { HeroStrip } from "@/components/home/HeroStrip";
import { HowItWorks } from "@/components/home/HowItWorks";
import { PopularGuides } from "@/components/home/PopularGuides";
import { TopTen } from "@/components/home/TopTen";
import { JsonLd } from "@/components/seo/JsonLd";
import { placeViews, snapshot } from "@/lib/data";
import { itemListJsonLd, websiteJsonLd } from "@/lib/seo";

export default function Home() {
  const meta = { generatedAt: snapshot.generatedAt, nextUpdateAt: snapshot.nextUpdateAt };
  return (
    <>
      <JsonLd data={websiteJsonLd()} />
      <JsonLd data={itemListJsonLd("Top 10 weekend places in Maharashtra", placeViews.slice(0, 10))} />
      <HeroStrip snapshot={snapshot} count={placeViews.length} />
      <Explorer places={placeViews} meta={meta} />
      <div className="mt-14 space-y-14">
        <Bento places={placeViews} snapshot={snapshot} />
        <TopTen places={placeViews} />
        <PopularGuides />
        <HowItWorks snapshot={snapshot} />
      </div>
    </>
  );
}
