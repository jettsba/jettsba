import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { LANGUAGES, ORIGIN, pages, pathOf, renderPage, SRC, urlOf } from "./pages.js";

// Copies src into dist and adds a page for every address, sitemap.xml and robots.txt
const DIST = new URL("../dist/", import.meta.url);

function sitemapXml() {
  const alternate = (page, code, language) =>
    `<xhtml:link rel="alternate" hreflang="${code}" href="${urlOf(page, language)}"/>`;
  const urls = pages.flatMap((page) => {
    const alternates = [
      ...LANGUAGES.map((language) => alternate(page, language, language)),
      alternate(page, "x-default", "en"),
    ].join("");
    return LANGUAGES.map(
      (language) => `<url><loc>${urlOf(page, language)}</loc>${alternates}</url>`,
    );
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
}

const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${ORIGIN}/sitemap.xml
`;

await rm(DIST, { recursive: true, force: true });
await cp(SRC, DIST, { recursive: true, filter: (path) => !path.endsWith(".DS_Store") });

for (const page of pages)
  for (const language of LANGUAGES) {
    const folder = new URL(`.${pathOf(page, language)}`, DIST);
    await mkdir(folder, { recursive: true });
    await writeFile(new URL("index.html", folder), await renderPage(page, language));
  }
await writeFile(new URL("sitemap.xml", DIST), sitemapXml());
await writeFile(new URL("robots.txt", DIST), robotsTxt);

console.log(`dist is ready, ${pages.length * LANGUAGES.length} pages`);
