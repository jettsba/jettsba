import sections from "../data/sections.js";
import { escapeHtml } from "../core/html.js";
import { say } from "../core/i18n.js";
import { phone } from "../core/media.js";
import { currentRoute, navigate } from "../core/router.js";
import { rectOf } from "../core/scale.js";

// The menu of a phone, a wheel of sections at the bottom like the mode dial of a camera
const track = document.getElementById("dialTrack");
const itemOf = (id) => track.querySelector(`[data-section="${id}"]`);
let movedByCode = false;

// How far every item is from the middle, in its own widths
const distances = () => {
  const middle = rectOf(track).left + track.clientWidth / 2;
  return [...track.children].map((item) => {
    const { left, width } = rectOf(item);
    return { item, distance: Math.abs(left + width / 2 - middle) / width };
  });
};

// The closer an item is to the middle, the larger and brighter it gets
function shapeDial() {
  if (!phone.matches) return;
  distances().forEach(({ item, distance }) => {
    item.style.setProperty("--distance", Math.min(distance, 1.5).toFixed(3));
  });
}

export function turnDialTo(section, { instant }) {
  [...track.children].forEach((item) => {
    item.setAttribute("aria-current", item.dataset.section === section);
  });
  if (!phone.matches) return;
  const item = itemOf(section);
  const left = item.offsetLeft - track.clientWidth / 2 + item.clientWidth / 2;
  if (Math.abs(track.scrollLeft - left) < 2) return;
  movedByCode = true;
  track.scrollTo({ left, behavior: instant ? "instant" : "smooth" });
}

export function translateDial() {
  sections.forEach(({ id, label }) => (itemOf(id).textContent = say(label)));
  requestAnimationFrame(shapeDial);
}

// The section under the mark becomes the current one when the wheel stops
function openNearest() {
  if (movedByCode) return void (movedByCode = false);
  const [nearest] = distances().sort((a, b) => a.distance - b.distance);
  const { section } = nearest.item.dataset;
  if (section !== currentRoute().section) navigate(section);
}

export function startDial() {
  track.innerHTML = sections
    .map(
      ({ id, label }) =>
        `<button class="dial-item" data-section="${id}" aria-current="false">${escapeHtml(say(label))}</button>`,
    )
    .join("");

  let frame = 0;
  let stopTimer = 0;
  track.addEventListener("scroll", () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(shapeDial);
    clearTimeout(stopTimer);
    stopTimer = setTimeout(openNearest, 140);
  });
  track.addEventListener("click", (event) => {
    const item = event.target.closest(".dial-item");
    if (item) navigate(item.dataset.section);
  });
  addEventListener("resize", shapeDial);
  requestAnimationFrame(shapeDial);
}
