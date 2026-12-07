import { Explorer } from "@/components/explore/Explorer";
import { Bento } from "@/components/home/Bento";
import { HeroStrip } from "@/components/home/HeroStrip";
import { HowItWorks } from "@/components/home/HowItWorks";
import { TopTen } from "@/components/home/TopTen";
import { placeViews, snapshot } from "@/lib/data";

export default function Home() {
  const meta = { generatedAt: snapshot.generatedAt, nextUpdateAt: snapshot.nextUpdateAt };
  return (
    <>
      <HeroStrip snapshot={snapshot} />
      <Explorer places={placeViews} meta={meta} />
      <div className="mt-14 space-y-14">
        <Bento places={placeViews} snapshot={snapshot} />
        <TopTen places={placeViews} />
        <HowItWorks snapshot={snapshot} />
      </div>
    </>
  );
}
