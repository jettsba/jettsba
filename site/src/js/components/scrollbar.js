import { scale } from "../core/scale.js";

// One scrollbar for the whole site: a column of short ticks at the right edge of the panel that is
// being scrolled, the dark ones show the place. Phones keep the system one
const REST_TIME = 900;
const THUMB = 56;
const CORNER = 20;

export function startScrollbar() {
  const bar = document.createElement("div");
  bar.className = "scrollbar";
  bar.setAttribute("aria-hidden", "true");
  bar.innerHTML = "<i></i>";
  document.body.append(bar);

  const lastScroll = new WeakMap();
  let panel = null;
  let grabbedAt = null;
  let quietUntil = 0;
  let timer = 0;

  const hide = () => bar.classList.remove("on");

  function hideLater() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (grabbedAt !== null || bar.matches(":hover")) hideLater();
      else hide();
    }, REST_TIME);
  }

  // Along the edge of the panel, clear of its round corners. For the page itself CSS has the place
  function moveToPanel() {
    bar.style.cssText = "";
    if (panel === document.scrollingElement) return;
    const { top, right, height } = panel.getBoundingClientRect();
    const corner = CORNER * scale;
    bar.style.top = `${top + corner}px`;
    bar.style.left = `${right - bar.offsetWidth}px`;
    bar.style.height = `${height - corner * 2}px`;
  }

  function measure() {
    const track = bar.clientHeight - THUMB;
    const maxScroll = panel.scrollHeight - panel.clientHeight;
    const progress = Math.min(1, Math.max(0, panel.scrollTop / maxScroll));
    return { track, maxScroll, thumbTop: track * progress };
  }

  function onScroll({ target }) {
    const element = target === document ? document.scrollingElement : target;
    const hasMoved = (lastScroll.get(element) ?? 0) !== element.scrollTop;
    lastScroll.set(element, element.scrollTop);
    // Sideways strips and the jump to the top on a new screen don't count
    const isScrollable = element.scrollHeight - element.clientHeight >= 2;
    if (!hasMoved || !isScrollable || performance.now() < quietUntil) return;

    panel = element;
    if (grabbedAt === null) moveToPanel();
    bar.style.setProperty("--top", `${measure().thumbTop}px`);
    bar.style.setProperty("--size", `${THUMB}px`);
    bar.classList.add("on");
    hideLater();
  }

  const positionOf = (event) => event.clientY - bar.getBoundingClientRect().top;

  function drag(event) {
    if (grabbedAt === null) return;
    const { track, maxScroll } = measure();
    panel.scrollTop = ((positionOf(event) - grabbedAt) / track) * maxScroll;
  }

  // Scroll doesn't bubble, but it can be caught on the way down
  document.addEventListener("scroll", onScroll, { capture: true, passive: true });
  addEventListener("route", () => {
    quietUntil = performance.now() + 300;
    hide();
  });

  bar.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    const inThumb = positionOf(event) - measure().thumbTop;
    grabbedAt = inThumb >= 0 && inThumb <= THUMB ? inThumb : THUMB / 2;
    bar.setPointerCapture(event.pointerId);
    drag(event);
  });
  bar.addEventListener("pointermove", drag);
  bar.addEventListener("lostpointercapture", () => {
    grabbedAt = null;
    hideLater();
  });
}
