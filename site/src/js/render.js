import sections from "./data/sections.js";
import { findItem } from "./core/catalog.js";
import { createElement } from "./core/html.js";
import { inEnglish } from "./core/i18n.js";
import { desktop, phone, reducedMotion } from "./core/media.js";
import { currentRoute, redirect } from "./core/router.js";
import { rectOf } from "./core/scale.js";
import { nameOf, pageTitle } from "./core/title.js";
import { turnDialTo } from "./components/dial.js";
import { showMessage } from "./components/lcd.js";
import { selectMenuRow } from "./components/menu.js";
import { flipLetters } from "./effects/flip-letters.js";
import { rollNumbers } from "./effects/roll.js";
import overview from "./views/overview.js";
import stack from "./views/stack.js";
import timeline from "./views/timeline.js";
import work from "./views/work.js";

// Every section is a view: html(item) and inspectorHtml(item) give the markup, mount(root, item, delay)
// starts it. A view with select(item, wasOpen) stays on the stage when another item is chosen in it
export const views = { overview, work, timeline, stack };

const stage = document.getElementById("stage");
const inspector = document.getElementById("inspector");

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const LEAVE_TIME = 150;
const ENTER_TIME = 400;
const ENTER_DELAY = 80;
const MOVES = {
  down: { leave: [0, -10], enter: [0, 18] },
  up: { leave: [0, 10], enter: [0, -18] },
  side: { leave: [-10, 0], enter: [18, 0] },
  open: { leave: [0, 0], enter: [0, 8] },
};

let previous = null;
let closeTimer = 0;
let widthTimer = 0;
const seenScreens = new Set();

// Phones scroll the whole page, a simple CSS animation is enough for them
const isAnimated = () => !phone.matches && !reducedMotion.matches;
const markAnimated = () => document.documentElement.classList.toggle("animated", isAnimated());

const panelTime = () =>
  parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--t-panel"));

export const stageHtml = ({ section }, item) =>
  `<div class="stage-body boot">${views[section].html(item)}</div>`;

/* Transitions of the stage */

function moveBetween(from, to) {
  const indexOf = ({ section }) => sections.findIndex(({ id }) => id === section);
  const step = indexOf(to) - indexOf(from);
  if (step) return MOVES[step > 0 ? "down" : "up"];
  return from.id && to.id ? MOVES.side : MOVES.open;
}

// The old screen is frozen over the new one and fades out. A click in the middle of a transition
// doesn't wait: the screen that is still coming in leaves from where it is now
function leave(move) {
  stage.querySelectorAll(":scope > .stage-ghost").forEach((ghost) => ghost.remove());
  const old = stage.querySelector(":scope > .stage-body");
  if (!old) return;

  const { opacity, transform } = getComputedStyle(old);
  const start = transform === "none" ? "translate(0px, 0px)" : transform;
  const box = {
    top: old.offsetTop - stage.scrollTop,
    left: old.offsetLeft,
    width: old.offsetWidth,
    height: old.offsetHeight,
  };
  old.getAnimations().forEach((animation) => animation.cancel());
  Object.entries(box).forEach(([side, value]) => (old.style[side] = `${value}px`));

  // A moved node loses the scroll of everything inside, and the gallery would show another slide
  const scrolled = [...old.querySelectorAll("*")]
    .filter((element) => element.scrollLeft)
    .map((element) => [element, element.scrollLeft]);
  const ghost = document.createElement("div");
  ghost.className = "stage-ghost";
  ghost.inert = true;
  ghost.setAttribute("aria-hidden", "true");
  ghost.append(old);
  stage.append(ghost);
  scrolled.forEach(([element, left]) => element.scrollTo({ left, behavior: "instant" }));

  const [x, y] = move.leave;
  old
    .animate(
      { opacity: [opacity, 0], transform: [start, `${start} translate(${x}px, ${y}px)`] },
      { duration: LEAVE_TIME, easing: EASE, fill: "forwards" },
    )
    .finished.then(() => ghost.remove())
    .catch(() => {});
}

function enter(body, move) {
  const [x, y] = move.enter;
  body.animate(
    { opacity: [0, 1], transform: [`translate(${x}px, ${y}px)`, "translate(0px, 0px)"] },
    { duration: ENTER_TIME, delay: ENTER_DELAY, easing: EASE, fill: "backwards" },
  );
}

// While the side panel opens, the stage gets narrower in every frame. The new screen takes its final
// width at once, so its lines don't break anew on the way
function holdFinalWidth(body, isOpen) {
  clearTimeout(widthTimer);
  const deviceStyle = getComputedStyle(document.querySelector(".device"));
  const now = parseFloat(deviceStyle.getPropertyValue("--inspector"));
  const full = parseFloat(deviceStyle.getPropertyValue("--inspector-width"));
  const goal = desktop.matches && isOpen ? full : 0;
  if (now === goal) return;
  const { paddingLeft, paddingRight } = getComputedStyle(stage);
  const inner = stage.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
  body.style.width = `${inner + now - goal}px`;
  widthTimer = setTimeout(() => (body.style.width = ""), panelTime() + 60);
}

function renderStage(route, item) {
  const body = createElement(stageHtml(route, item));
  if (previous && isAnimated()) {
    const move = moveBetween(previous, route);
    leave(move);
    stage.prepend(body);
    holdFinalWidth(body, !!item);
    enter(body, move);
  } else stage.replaceChildren(body);
  stage.scrollTop = 0;
}

/* Inspector */

// The panel opens with its content already in place, and is cleared only after it has closed
function renderInspector({ section }, item, { wasOpen, isPatch }) {
  clearTimeout(closeTimer);
  if (!item) {
    if (wasOpen) closeTimer = setTimeout(() => inspector.replaceChildren(), panelTime() + 40);
    return;
  }

  const card = createElement(views[section].inspectorHtml(item));
  inspector.replaceChildren(card);
  if (!wasOpen) return;
  card.classList.remove("boot");
  if (!isPatch && isAnimated())
    card.animate(
      { opacity: [0.35, 1], transform: ["translateY(6px)", "translateY(0px)"] },
      { duration: ENTER_TIME, easing: EASE },
    );
}

/* Around the screens */

// On a phone a new section starts from the top, an item from the start of the stage,
// and the way back leads to the card of that item
function scrollPhone({ section, id }) {
  if (section !== previous.section) return scrollTo({ top: 0, behavior: "instant" });
  const card = !id && stage.querySelector(`[data-go="${section}/${previous.id}"]`);
  if (card && section !== "stack")
    return card.scrollIntoView({ block: "center", behavior: "instant" });

  // Tools of the same layer don't move the page, and neither does a slab that is already in sight
  const isAnotherTool = section === "stack" && id && previous.id;
  const { marginTop } = getComputedStyle(stage);
  const top = Math.max(0, rectOf(stage).top + scrollY - parseFloat(marginTop) - 10);
  if (isAnotherTool || (section === "stack" && scrollY <= top)) return;
  scrollTo({ top, behavior: "instant" });
}

function announce({ section }, item) {
  const { label } = sections.find(({ id }) => id === section);
  showMessage([label, item && nameOf(item)].filter(Boolean).map(inEnglish).join(" / "));
}

function animateTexts({ section, id }, { isPatch, isFirst }) {
  const body = stage.querySelector(":scope > .stage-body");
  if (id && previous?.id !== id)
    flipLetters(inspector.firstElementChild, { share: 0.2, span: 260, late: 0.16 });
  if (isPatch) return;
  const screen = `${section}/${id}`;
  if (!seenScreens.has(screen)) rollNumbers(body);
  seenScreens.add(screen);
  if (!isFirst) flipLetters(body, { delay: ENTER_DELAY, late: 0.16 });
}

/* Render */

export function render() {
  const route = currentRoute();
  const { section, id } = route;
  const item = findItem(route);
  if (id && !item) return redirect(section);

  const view = views[section];
  const isFirst = !previous;
  const isPatch = previous?.section === section && !!view.select;
  const wasOpen = !!previous?.id;

  document.body.dataset.section = section;
  document.body.dataset.inspector = item ? "on" : "off";
  document.title = pageTitle(section, item);
  selectMenuRow(section, { instant: isFirst });

  if (isPatch) view.select(item, wasOpen);
  else renderStage(route, item);
  renderInspector(route, item, { wasOpen, isPatch });

  if (!isFirst) announce(route, item);
  turnDialTo(section, { instant: isFirst });
  if (!isFirst && phone.matches) scrollPhone(route);
  animateTexts(route, { isPatch, isFirst });
  if (!isPatch)
    view.mount?.(stage.querySelector(":scope > .stage-body"), item, isFirst ? 0 : ENTER_DELAY);

  previous = route;
}

export function startRender() {
  phone.addEventListener("change", markAnimated);
  reducedMotion.addEventListener("change", markAnimated);
  markAnimated();
  addEventListener("route", render);
  render();
}
