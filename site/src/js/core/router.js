import sections from "../data/sections.js";
import { lang } from "./i18n.js";

const sectionIds = sections.map((section) => section.id);
const toPath = ({ section, id }) => (id ? `${section}/${id}` : section);

// A project has a page of its own: work/void -> /work/void/
// A job or a tool only opens a panel on the page: stack/react -> /stack/#react
export function hrefTo(path) {
  const [section, id] = path.split("/");
  const page = section === "overview" ? "/" : `/${section}/`;
  const item = !id ? "" : section === "work" ? `${id}/` : `#${id}`;
  return (lang === "en" ? "/en" : "") + page + item;
}

export const linkTo = (path) => `href="${hrefTo(path)}" data-go="${path}"`;

export function currentRoute() {
  const path = location.pathname.replace(/^\/en(?=\/|$)/, "").replace("index.html", "");
  const [section, id] = path.split("/").filter(Boolean);
  if (!sectionIds.includes(section) || section === "overview")
    return { section: "overview", id: null };
  return { section, id: id || location.hash.slice(1) || null };
}

const currentAddress = () => location.pathname + location.search + location.hash;

// Puts the language and the clean form of the route into the address bar
export function syncAddress() {
  const address = hrefTo(toPath(currentRoute()));
  if (currentAddress() !== address) history.replaceState(null, "", address);
}

const announce = () => dispatchEvent(new Event("route"));

export function navigate(path) {
  const address = hrefTo(path);
  if (currentAddress() === address) return;
  history.pushState(null, "", address);
  announce();
}

export function redirect(path) {
  history.replaceState(null, "", hrefTo(path));
  announce();
}

export function startRouter() {
  syncAddress();

  document.addEventListener("click", (event) => {
    const link = event.target.closest("[data-go]");
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    navigate(link.dataset.go);
  });

  addEventListener("popstate", () => {
    syncAddress();
    announce();
  });
}
