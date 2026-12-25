import sections from "./data/sections.js";
import { collections, findItem, neighbour, toolsOfLayer } from "./core/catalog.js";
import { phone } from "./core/media.js";
import { currentRoute, navigate } from "./core/router.js";

// Keyboard and swipes. Up and down go through the sections, left and right through the open items
const MIN_SWIPE = 60;

function goToSection(step) {
  const { section } = currentRoute();
  const current = sections.find(({ id }) => id === section);
  navigate(neighbour(sections, current, step).id);
}

function goToItem(step) {
  const route = currentRoute();
  const item = findItem(route);
  if (!item) return;
  // In Stack the neighbours are the tools of the open layer
  const list = item.layer ? toolsOfLayer(item.layer) : collections[route.section];
  navigate(`${route.section}/${neighbour(list, item, step).id}`);
}

function onKeyDown(event) {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const { section, id } = currentRoute();
  const numbered = sections[event.key - 1];
  if (numbered) return navigate(numbered.id);
  if (event.key === "Escape" && id) return navigate(section);
  if (event.key === "ArrowLeft") return goToItem(-1);
  if (event.key === "ArrowRight") return goToItem(1);
  const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
  if (!step) return;
  event.preventDefault();
  goToSection(step);
}

export function startNavigation() {
  document.addEventListener("keydown", onKeyDown);

  const stage = document.getElementById("stage");
  let start = null;

  stage.addEventListener("pointerdown", (event) => {
    const hasOwnSwipe = event.target.closest(".gallery, .layers-filter");
    if (!phone.matches || event.pointerType === "mouse" || hasOwnSwipe) return;
    start = { x: event.clientX, y: event.clientY };
  });
  stage.addEventListener("pointercancel", () => (start = null));
  stage.addEventListener("pointerup", (event) => {
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    if (Math.abs(dx) < MIN_SWIPE || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    const step = dx < 0 ? 1 : -1;
    if (currentRoute().id) goToItem(step);
    else goToSection(step);
  });
}
