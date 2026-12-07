import { existsSync, readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const LIMIT_KB = 150;
const pages = ["index", "weekend", "place/lonavala"];
let failed = false;

for (const page of pages) {
  const file = `.next/server/app/${page}.html`;
  if (!existsSync(file)) {
    console.log(`skip ${page}: no prerendered html`);
    continue;
  }
  const html = readFileSync(file, "utf8");
  const srcs = [
    ...new Set(
      [...html.matchAll(/<script[^>]*>/g)]
        .map((m) => m[0])
        .filter((tag) => !/nomodule/i.test(tag))
        .map((tag) => tag.match(/src="\/_next\/([^"?]+)/)?.[1])
        .filter(Boolean),
    ),
  ];
  const kb = srcs.reduce((s, src) => s + gzipSync(readFileSync(`.next/${src}`)).length, 0) / 1024;
  console.log(`${page}: ${kb.toFixed(1)} KB gzip across ${srcs.length} scripts`);
  if (kb > LIMIT_KB) failed = true;
}

if (failed) {
  console.error(`First-load JS is over ${LIMIT_KB} KB`);
  process.exit(1);
}
