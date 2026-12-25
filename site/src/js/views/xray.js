import { whenIdle } from "../core/html.js";
import { finePointer, phone } from "../core/media.js";
import { rectOf, scale } from "../core/scale.js";
import { setTexture } from "../effects/texture.js";
import { renderCode, showLensPosition } from "./xray-code.js";

// Dev mode of the overview: the cursor becomes a hole, and the code of the page is seen through it.
// The key next to the language turns it on, so does the cut out word in the headline.
// The next click or Esc turns it off
const ENTRANCE_TIME = 480;

const isArmed = (overview) => overview.isConnected && overview.classList.contains("armed");

export function refreshXray(overview) {
  if (isArmed(overview)) renderCode(overview);
}

export function mountXray(overview, delay) {
  if (!finePointer.matches) return;
  const stage = overview.closest(".stage");
  const key = overview.querySelector(".xray-key");
  const word = overview.querySelector(".cutout");
  let isOn = false;

  function moveLens(x, y) {
    overview.style.setProperty("--mx", `${x}px`);
    overview.style.setProperty("--my", `${y}px`);
    showLensPosition(overview);
  }

  function followMouse({ clientX, clientY }) {
    const box = rectOf(overview);
    moveLens(clientX / scale - box.left, clientY / scale - box.top);
  }

  // A click from the keyboard has no position, then the hole opens on the word
  function moveLensToWord() {
    const box = rectOf(overview);
    const { left, top, width, height } = rectOf(word);
    moveLens(left - box.left + width / 2, top - box.top + height / 2);
  }

  function toggle(next) {
    isOn = next;
    overview.classList.remove("peek", "away");
    overview.classList.toggle("dev", isOn);
    key.setAttribute("aria-pressed", isOn);
  }

  function turnOn(event) {
    if (isOn || phone.matches) return;
    if (event.detail === 0) moveLensToWord();
    else followMouse(event);
    toggle(true);
  }

  // Listeners of the document live as long as the screen does
  const controller = new AbortController();
  const listen = (type, handler, capture = false) =>
    document.addEventListener(
      type,
      (event) => {
        if (!overview.isConnected) controller.abort();
        else if (isOn) handler(event);
      },
      { signal: controller.signal, capture },
    );

  // A click on the stage only closes the hole and presses nothing under it
  listen(
    "click",
    (event) => {
      if (stage.contains(event.target)) {
        event.preventDefault();
        event.stopPropagation();
      }
      toggle(false);
    },
    true,
  );
  listen(
    "keydown",
    (event) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      toggle(false);
    },
    true,
  );
  listen("pointermove", (event) => {
    const isInside = stage.contains(event.target);
    overview.classList.toggle("away", !isInside);
    if (isInside) followMouse(event);
  });

  key.addEventListener("click", turnOn);
  word.addEventListener("click", turnOn);
  word.addEventListener("pointermove", (event) => {
    if (isOn || phone.matches) return;
    followMouse(event);
    overview.classList.add("peek");
  });
  word.addEventListener("pointerleave", () => overview.classList.remove("peek"));

  let resizeTimer = 0;
  const observer = new ResizeObserver(() => {
    if (!overview.isConnected) return observer.disconnect();
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(refreshXray, 160, overview);
  });
  observer.observe(overview);

  // The code is put together after the entrance of the screen, not to slow it down
  setTimeout(() => {
    whenIdle(() => {
      overview.classList.add("armed");
      refreshXray(overview);
    });
  }, delay + ENTRANCE_TIME);
}

// The cut out word is filled with lines of CSS. Until they are drawn it is just black
document.fonts.load('400 6px "Spline Sans Mono"').finally(() => {
  const width = 240;
  const height = 60;
  const code =
    ".headline { font-size: clamp(28px, 4.6cqi, 45px); line-height: 0.98; letter-spacing: -0.045em; font-weight: 700; } ";
  setTexture("--cut", {
    width,
    height,
    density: 3,
    draw(context) {
      context.fillStyle = "#121212";
      context.fillRect(0, 0, width, height);
      context.font = '400 6px "Spline Sans Mono", monospace';
      context.fillStyle = "#565752";
      for (let line = 0; line < 9; line++)
        context.fillText(code.slice(line * 11) + code, -4, 6 + line * 7);
    },
  });
});
