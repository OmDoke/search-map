import { SITE_NAME, SITE_URL } from "./site";
import type { PlaceView } from "./types";

function placeType(p: PlaceView) {
  if (p.category === "city") return "City";
  const extra =
    p.category === "fort" ? "LandmarksOrHistoricalBuildings" :
    p.category === "religious" ? "HinduTemple" :
    p.tags.includes("beach") ? "Beach" :
    p.tags.includes("wildlife") ? "Park" :
    p.tags.includes("heritage") ? "LandmarksOrHistoricalBuildings" :
    p.tags.includes("waterfall") || p.tags.includes("lake") ? "BodyOfWater" :
    p.tags.includes("hill") ? "TouristDestination" :
    p.tags.includes("trek") ? "Mountain" :
    null;
  return extra ? ["TouristAttraction", extra] : "TouristAttraction";
}

export function placeJsonLd(p: PlaceView) {
  return {
    "@context": "https://schema.org",
    "@type": placeType(p),
    "@id": `${SITE_URL}/place/${p.slug}#place`,
    name: p.name,
    alternateName: p.mr,
    description: p.about,
    url: `${SITE_URL}/place/${p.slug}`,
    image: `${SITE_URL}/place/${p.slug}/opengraph-image`,
    geo: { "@type": "GeoCoordinates", latitude: p.lat, longitude: p.lng },
    address: { "@type": "PostalAddress", addressLocality: p.district, addressRegion: "Maharashtra", addressCountry: "IN" },
    ...(p.wiki ? { sameAs: `https://en.wikipedia.org/wiki/${p.wiki}` } : {}),
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: `${SITE_URL}${it.path}` })),
  };
}

export function itemListJsonLd(name: string, places: PlaceView[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    numberOfItems: places.length,
    itemListElement: places.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}/place/${p.slug}`,
      name: p.name,
    })),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: ["en-IN", "mr-IN"],
    description: "Weekend-demand map for Maharashtra's forts, beaches, temples and hill stations.",
  };
}
