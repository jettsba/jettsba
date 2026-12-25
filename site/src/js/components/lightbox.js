import { word } from "../core/i18n.js";
import { createElement } from "../core/html.js";
import { reducedMotion } from "../core/media.js";
import { rectOf, scale } from "../core/scale.js";

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const SWIPE_SPEED = 0.45;

const lightboxHtml = (hasMany) => `
  <dialog class="lightbox" tabindex="-1" aria-label="${word("fullScreen")}">
    <div class="lightbox-shade"></div>
    <div class="lightbox-stage"></div>
    <div class="lightbox-bar">
      ${hasMany ? `<button class="key" data-turn="-1" aria-label="${word("previousScreen")}">◀</button>` : ""}
      <p class="lightbox-lcd" aria-live="polite"><b></b><span></span></p>
      ${hasMany ? `<button class="key" data-turn="1" aria-label="${word("nextScreen")}">▶</button>` : ""}
      <button class="key lightbox-before" hidden>${word("before")}</button>
      <button class="key lightbox-close">${word("close")}</button>
    </div>
  </dialog>`;

/* Geometry of the flight */

// What flies: every phone of a row on its own, a wide picture as a whole
const partsOf = (shot) => (shot.matches(".phones") ? [...shot.querySelectorAll(".phone")] : [shot]);

function frameOf(element) {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2, width, height };
}

const isOnScreen = ({ x, y }) => x > 0 && x < innerWidth && y > 0 && y < innerHeight;

const moveOver = (from, to) =>
  `translate(${from.x - to.x}px, ${from.y - to.y}px) scale(${from.width / to.width}, ${from.height / to.height})`;

// At rest the browser paints a box on whole pixels, in flight it doesn't, and the difference is a jump
// at the landing. So both ends of the flight stand on whole pixels from the start
function snapToPixels(elements, root) {
  elements.forEach((element) => (element.style.left = element.style.top = ""));
  const origin = root ? rectOf(root) : { left: 0, top: 0 };
  const shifts = elements.map((element) => {
    const rect = root ? rectOf(element) : element.getBoundingClientRect();
    let x = rect.left - origin.left;
    let y = rect.top - origin.top;
    for (
      let parent = element.parentElement;
      parent && parent !== root;
      parent = parent.parentElement
    ) {
      x += parent.scrollLeft;
      y += parent.scrollTop;
    }
    return [Math.round(x) - x, Math.round(y) - y];
  });
  elements.forEach((element, i) => {
    element.style.left = `${shifts[i][0].toFixed(3)}px`;
    element.style.top = `${shifts[i][1].toFixed(3)}px`;
  });
}

const stopAnimations = (element) =>
  element.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());

/* Lightbox */

// slides: [{ label, hasBefore, createShot }], placeOf(i) is where the slide lives on the page.
// The picture flies out of its place and goes back to the place of the one that is open now
export function openLightbox({
  slides,
  index = 0,
  placeOf = () => null,
  onMove = () => {},
  isBefore = false,
  onBefore = () => {},
  onClose = () => {},
}) {
  const hasMany = slides.length > 1;
  const box = createElement(lightboxHtml(hasMany).trim());
  const [shade, stage, bar] = box.children;
  const counter = bar.querySelector("b");
  const label = bar.querySelector("span");
  const beforeKey = bar.querySelector(".lightbox-before");
  let current = index;
  let shot = null;
  let isClosing = false;

  /* Slides */

  // Wide enough for the longest name, so the keys stay under the cursor
  label.style.minWidth = `${Math.max(...slides.map((slide) => slide.label.length))}ch`;

  // The rim of a phone is thicker here by as much as the phone is larger
  function matchRim([part], [place]) {
    if (part.matches(".phone"))
      box.style.setProperty("--zoom", (part.offsetWidth / place.width) * scale);
  }

  function show(next) {
    const slide = slides[next];
    current = next;
    shot = slide.createShot();
    stage.append(shot);
    if (box.open) snapToPixels(partsOf(shot));
    counter.textContent = hasMany ? `${next + 1}/${slides.length}` : "";
    label.textContent = slide.label;
    beforeKey.hidden = !slide.hasBefore;
  }

  function setBefore(isOn) {
    isBefore = isOn;
    box.classList.toggle("show-before", isOn);
    beforeKey.setAttribute("aria-pressed", isOn);
  }

  // offset is how far the finger has already taken the picture
  function turn(step, offset = 0) {
    if (!hasMany || isClosing) return;
    setZoom(false);
    const old = shot;
    const distance = offset ? stage.clientWidth * 0.6 : 56;
    stopAnimations(old);
    old.style.transform = "";
    show((current + step + slides.length) % slides.length);
    onMove(current);
    if (reducedMotion.matches) return old.remove();

    const start = `translateX(${offset}px)`;
    const end = `translateX(${offset - step * distance}px)`;
    old
      .animate(
        { transform: [start, end], opacity: [1, 0] },
        { duration: 220, easing: "ease-out", fill: "forwards" },
      )
      .finished.finally(() => old.remove())
      .catch(() => {});
    shot.animate(
      { transform: [`translateX(${step * distance}px)`, "none"], opacity: [0, 1] },
      { duration: 340, easing: EASE },
    );
  }

  /* Opening and closing */

  function flyIn() {
    shade.animate({ opacity: [0, 1] }, { duration: 260, easing: "ease-out" });
    bar.animate(
      { opacity: [0, 1], transform: ["translateY(12px)", "none"] },
      { duration: 320, easing: EASE },
    );
    const parts = partsOf(shot);
    const place = placeOf(index);
    const from = place && partsOf(place).map(frameOf);
    const to = parts.map(frameOf);
    if (from) matchRim(parts, from);
    parts.forEach((part, i) =>
      part.animate(
        from
          ? { transform: [moveOver(from[i], to[i]), "none"] }
          : { transform: ["scale(0.96)", "none"], opacity: [0, 1] },
        { duration: 420, easing: EASE },
      ),
    );
  }

  async function flyBack(from) {
    const parts = partsOf(shot);
    const rest = parts.map(frameOf);
    const place = placeOf(current);
    const places = place ? partsOf(place) : [];
    snapToPixels(places, document.querySelector(".device"));
    const to = places.map(frameOf);
    const hasPlace = to.some(isOnScreen);
    if (to.length) matchRim(parts, to);

    // The place is empty during the flight, but its background and keys stay
    const hidden = hasPlace
      ? places.flatMap((el) => (el.matches(".phone") ? el : [...el.querySelectorAll("img")]))
      : [];
    hidden.forEach((element) => (element.style.visibility = "hidden"));

    const timing = { duration: hasPlace ? 340 : 200, easing: EASE, fill: "forwards" };
    parts.forEach((part, i) => {
      const start = moveOver(from[i], rest[i]);
      part.animate(
        hasPlace
          ? { transform: [start, moveOver(to[i], rest[i])] }
          : { transform: [start, `${start} scale(0.96)`], opacity: [1, 0] },
        timing,
      );
    });
    await shade.animate({ opacity: [getComputedStyle(shade).opacity, 0] }, timing).finished;
    hidden.forEach((element) => (element.style.visibility = ""));
    if (!hasPlace) return;

    // The phone on the page has its own shadow, two of them would blink
    parts.forEach((part) => part.classList.toggle("landed", part.matches(".phone")));
    await shot.animate({ opacity: [1, 0] }, { duration: 130, easing: "ease-out", fill: "forwards" })
      .finished;
  }

  async function close() {
    if (isClosing) return;
    isClosing = true;
    setZoom(false);
    const from = partsOf(shot).map(frameOf);
    stopAnimations(shot);
    shot.style.transform = "";
    box.classList.add("closing");
    if (!reducedMotion.matches) await flyBack(from);
    remove();
  }

  function remove() {
    if (!box.isConnected) return;
    removeEventListener("route", remove);
    box.close();
    // The browser gives the focus back with a ring, onClose decides about it
    document.activeElement.blur();
    box.remove();
    onClose();
  }

  /* Zoom */

  // A wide picture on a narrow screen is small even here: a tap makes it readable, then it scrolls
  const isSmall = () => !shot.matches(".phones") && shot.offsetWidth < 900;

  function setZoom(isOn, x = 0.5, y = 0.5) {
    if (isOn === stage.classList.contains("zoomed")) return;
    stage.classList.toggle("zoomed", isOn);
    if (isOn)
      stage.scrollTo(
        shot.offsetWidth * x - stage.clientWidth / 2,
        shot.offsetHeight * y - stage.clientHeight / 2,
      );
  }

  function tap({ clientX, clientY }) {
    const hit = document.elementFromPoint(clientX, clientY)?.closest(".shot, .phone");
    if (!hit || hit.matches(".phones")) return close();
    if (stage.classList.contains("zoomed")) return setZoom(false);
    const { left, top, width, height } = shot.getBoundingClientRect();
    if (isSmall()) setZoom(true, (clientX - left) / width, (clientY - top) / height);
  }

  /* Swipes: sideways turns the pictures, down closes */

  let gesture = null;

  function drag({ clientX, clientY, pointerType }) {
    if (!gesture || pointerType === "mouse" || stage.classList.contains("zoomed")) return;
    const dx = clientX - gesture.x;
    const dy = clientY - gesture.y;
    if (!gesture.axis && Math.hypot(dx, dy) > 8)
      gesture.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    if (gesture.axis === "x") shot.style.transform = `translateX(${hasMany ? dx : dx / 4}px)`;
    if (gesture.axis === "y") {
      const down = Math.max(0, dy);
      shot.style.transform = `translateY(${dy > 0 ? dy : dy / 5}px) scale(${1 - down / 2600})`;
      shade.style.opacity = 1 - down / 520;
    }
  }

  function returnShot() {
    const { transform } = shot.style;
    if (!transform) return;
    shot.style.transform = shade.style.opacity = "";
    shot.animate({ transform: [transform, "none"] }, { duration: 300, easing: EASE });
  }

  function drop(event) {
    if (!gesture) return;
    const { x, y, time, axis } = gesture;
    gesture = null;
    const dx = event.clientX - x;
    const dy = event.clientY - y;
    const isFast = (distance) => Math.abs(distance) / (event.timeStamp - time) > SWIPE_SPEED;

    if (axis === "x" && hasMany && (Math.abs(dx) > stage.clientWidth * 0.25 || isFast(dx)))
      return turn(-Math.sign(dx), dx);
    if (axis === "y" && dy > 0 && (dy > 120 || isFast(dy))) return close();
    if (axis) return returnShot();
    if (Math.hypot(dx, dy) <= 8) tap(event);
  }

  /* Events */

  stage.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary) return void (gesture = null);
    if (event.button || isClosing) return;
    gesture = { x: event.clientX, y: event.clientY, time: event.timeStamp, axis: null };
  });
  stage.addEventListener("pointermove", drag);
  stage.addEventListener("pointerup", drop);
  stage.addEventListener("pointercancel", () => {
    gesture = null;
    returnShot();
  });

  bar.addEventListener("click", (event) => {
    const key = event.target.closest("button");
    if (!key) return;
    if (key.matches(".lightbox-close")) return close();
    if (key.dataset.turn) return turn(+key.dataset.turn);
    setBefore(!isBefore);
    onBefore(isBefore);
  });
  box.addEventListener("keydown", (event) => {
    event.stopPropagation();
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!step) return;
    event.preventDefault();
    turn(step);
  });
  box.addEventListener("cancel", (event) => {
    event.preventDefault();
    close();
  });
  addEventListener("route", remove);

  document.body.append(box);
  setBefore(isBefore);
  show(index);
  box.showModal();
  snapToPixels(partsOf(shot));
  // Takes the focus itself, so no key is lit when the view opens
  box.focus({ preventScroll: true });
  if (!reducedMotion.matches) flyIn();
}
