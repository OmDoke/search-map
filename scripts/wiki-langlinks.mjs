import { readFileSync, writeFileSync } from "node:fs";

const FILE = "src/data/places.json";
const UA = "MaharashtraSearchMap/0.1 (https://github.com/OmDoke/search-map)";
const LANGS = ["mr", "hi"];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const places = JSON.parse(readFileSync(FILE, "utf8"));
const withWiki = places.filter((p) => p.wiki);

for (const lang of LANGS) {
  const found = {};
  for (let i = 0; i < withWiki.length; i += 50) {
    const batch = withWiki.slice(i, i + 50);
    const params = new URLSearchParams({
      action: "query",
      format: "json",
      formatversion: "2",
      prop: "langlinks",
      lllang: lang,
      lllimit: "max",
      titles: batch.map((p) => p.wiki.replaceAll("_", " ")).join("|"),
    });
    const res = await fetch(`https://en.wikipedia.org/w/api.php?${params}`, { headers: { "User-Agent": UA } });
    const json = await res.json();
    for (const page of json.query.pages) {
      const link = page.langlinks?.[0]?.title;
      if (link) found[page.title.replaceAll(" ", "_")] = link.replaceAll(" ", "_");
    }
    await sleep(1000);
  }
  for (const p of places) p[`wiki_${lang}`] = found[p.wiki] ?? "";
  console.log(lang, Object.keys(found).length, "of", withWiki.length);
}

writeFileSync(FILE, "[\n" + places.map((p) => "  " + JSON.stringify(p)).join(",\n") + "\n]\n");
