import { readdir, readFile } from "node:fs/promises";
import { PAGES } from "../src/js/data/pages.js";
import person from "../src/js/data/person.js";
import projects from "../src/js/data/projects.js";
import sections from "../src/js/data/sections.js";
import { layers, tools } from "../src/js/data/stack.js";
import timeline from "../src/js/data/timeline.js";

// Every address gets an html page of its own. The body is the same everywhere, only the meta tags
// and the text for robots differ
export const SRC = new URL("../src/", import.meta.url);
export const ORIGIN = "https://jettsba.dev";
export const LANGUAGES = ["ru", "en"];
export const pages = Object.keys(PAGES);

const LOCALES = { ru: "ru_RU", en: "en_US" };
const SITE_NAME = "jettsba.dev";
const PERSON_ID = `${ORIGIN}/#person`;
const STANDOFF = "https://standoff365.com/profile/jettsba/";

const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const escapeHtml = (text) => String(text).replace(/[&<>"]/g, (char) => ENTITIES[char]);

const projectOf = (page) => projects.find(({ id }) => page === `work/${id}`);
const sayIn = (language) => (value) => value?.[language] ?? value;

export const pathOf = (page, language) =>
  (language === "en" ? "/en" : "") + (page === "overview" ? "/" : `/${page}/`);
export const urlOf = (page, language) => ORIGIN + pathOf(page, language);

/* Structured data for search engines */

function personSchema(say) {
  const links = person.links.map(({ href }) => say(href));
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: say(person.name),
    alternateName: [person.passportName, person.handle],
    jobTitle: say(person.role),
    url: `${ORIGIN}/`,
    email: person.links.find(({ id }) => id === "email").value,
    sameAs: [...links.filter((href) => href.startsWith("https:")), STANDOFF],
    knowsAbout: ["JavaScript", "TypeScript", "React", "WebRTC", "Web security"],
  };
}

function schemaOf(page, language) {
  const say = sayIn(language);
  const project = projectOf(page);
  if (page === "overview") {
    const site = {
      "@type": "WebSite",
      name: SITE_NAME,
      url: urlOf(page, language),
      inLanguage: language,
      author: { "@id": PERSON_ID },
    };
    return [personSchema(say), site];
  }
  if (!project) return null;

  const trail = [
    ["overview", person.name],
    ["work", sections.find(({ id }) => id === "work").label],
    [page, project.title],
  ];
  const itemListElement = trail.map(([to, name], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: say(name),
    item: urlOf(to, language),
  }));
  return [{ "@type": "BreadcrumbList", itemListElement }];
}

/* Meta tags */

function metaHtml(page, language) {
  const title = escapeHtml(PAGES[page].title[language]);
  const description = escapeHtml(PAGES[page].text[language]);
  const url = urlOf(page, language);
  const other = LANGUAGES.find((candidate) => candidate !== language);
  const type = page === "overview" ? "profile" : projectOf(page) ? "article" : "website";
  const schema = schemaOf(page, language);

  const openGraph = {
    type,
    site_name: SITE_NAME,
    title,
    description,
    url,
    image: `${ORIGIN}/og/${page.split("/").pop()}.${language}.png`,
    "image:type": "image/png",
    "image:width": 1200,
    "image:height": 630,
    "image:alt": title,
    locale: LOCALES[language],
    "locale:alternate": LOCALES[other],
  };
  const tags = [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<link rel="canonical" href="${url}" />`,
    ...LANGUAGES.map(
      (code) => `<link rel="alternate" hreflang="${code}" href="${urlOf(page, code)}" />`,
    ),
    `<link rel="alternate" hreflang="x-default" href="${urlOf(page, "en")}" />`,
    ...Object.entries(openGraph).map(
      ([name, content]) => `<meta property="og:${name}" content="${content}" />`,
    ),
    `<meta name="twitter:card" content="summary_large_image" />`,
  ];
  if (schema) {
    const json = JSON.stringify({ "@context": "https://schema.org", "@graph": schema });
    tags.push(`<script type="application/ld+json">${json.replaceAll("<", "\\u003c")}</script>`);
  }
  return tags.join("\n    ");
}

/* What a robot without JavaScript reads, the same words the page shows */

const chapterHtml = (title, text) => `<h2>${escapeHtml(title)}</h2><p>${escapeHtml(text)}</p>`;

function chaptersHtml(page, say) {
  if (page === "timeline")
    return timeline.map(({ title, place, about }) =>
      chapterHtml(`${say(title)}, ${say(place)}`, say(about)),
    );
  if (page === "stack")
    return layers.map(({ id, label }) => {
      const names = tools.filter(({ layer }) => layer === id).map(({ name }) => name);
      return chapterHtml(say(label), names.join(", "));
    });
  return [];
}

function noscriptHtml(page, language) {
  const say = sayIn(language);
  const project = projectOf(page);
  // [labels](labels) opens an album, here it is just a word
  const plain = (text) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replaceAll("\n", " ");
  const link = (to, name) =>
    `<li><a href="${pathOf(to, language)}">${escapeHtml(say(name))}</a></li>`;

  const content = project
    ? [
        `<h1>${escapeHtml(say(project.title))}</h1>`,
        `<p>${escapeHtml(say(project.tagline))}</p>`,
        `<p>${escapeHtml(plain(say(project.lead)))}</p>`,
        ...say(project.points).map(([title, text]) => chapterHtml(title, plain(text))),
      ]
    : [
        `<h1>${escapeHtml(PAGES[page].title[language])}</h1>`,
        `<p>${escapeHtml(PAGES[page].text[language])}</p>`,
        ...chaptersHtml(page, say),
      ];
  const links = [
    ...sections.map(({ id, label }) => link(id, label)),
    ...projects.map(({ id, title }) => link(`work/${id}`, title)),
  ];
  return `<noscript>${content.join("")}<ul>${links.join("")}</ul></noscript>`;
}

/* The page itself */

// All modules are announced in the html, so the browser doesn't discover them one after another
async function preloadHtml() {
  const files = await readdir(SRC, { recursive: true });
  return files
    .filter((file) => file.endsWith(".js"))
    .sort()
    .map((file) => `<link rel="modulepreload" href="/${file}" />`)
    .join("\n    ");
}

export async function renderPage(page, language) {
  const template = await readFile(new URL("index.html", SRC), "utf8");
  const parts = {
    "<!-- meta -->": metaHtml(page, language),
    "<!-- modules -->": await preloadHtml(),
    "<!-- noscript -->": noscriptHtml(page, language),
    'lang="ru"': `lang="${language}"`,
  };
  return Object.entries(parts).reduce(
    (html, [mark, content]) => html.replace(mark, () => content),
    template,
  );
}
