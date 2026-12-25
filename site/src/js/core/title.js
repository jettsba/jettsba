import person from "../data/person.js";
import { PAGES } from "../data/pages.js";
import { lang, say } from "./i18n.js";

export const nameOf = (item) => item.title ?? item.name;

// A job or a tool has no page of its own, only a name in the tab of the browser
export function pageTitle(section, item) {
  const page = PAGES[item ? `${section}/${item.id}` : section];
  if (page) return page.title[lang];
  const [sectionName] = PAGES[section].title[lang].split(/ ·|:/);
  return `${say(nameOf(item))} · ${sectionName} · ${say(person.name)}`;
}
