import person from "../data/person.js";
import { rollDisplay } from "../effects/roll.js";
import { inEnglish } from "../core/i18n.js";
import { phone, reducedMotion } from "../core/media.js";

// The small screen of the device always speaks English
const MESSAGE_TIME = 2200;
const SPEED = 34;
const LINE = [person.name, person.status, person.relocation, person.role, person.focus];

export const lcdHtml = `
  <div class="lcd" data-message="off" aria-hidden="true">
    <div class="lcd-line"></div>
    <div class="lcd-message"></div>
  </div>`;

let messageTimer = 0;

export function showMessage(text) {
  const lcd = document.querySelector(".lcd");
  rollDisplay(lcd.querySelector(".lcd-message"), text.toUpperCase(), 220);
  lcd.dataset.message = "on";
  clearTimeout(messageTimer);
  messageTimer = setTimeout(() => (lcd.dataset.message = "off"), MESSAGE_TIME);
}

// The line is put together on the go: a part that has left is removed, the next one is added on the right.
// On a phone the header is folded everywhere but the overview, then the name joins the line
export function startLcdLine() {
  const lcd = document.querySelector(".lcd");
  const line = lcd.querySelector(".lcd-line");
  const isFolded = () => phone.matches && document.body.dataset.section !== "overview";
  let last = LINE.length - 1;
  let wasFolded = isFolded();
  let shift = 0;

  function addPart() {
    last = (last + 1) % LINE.length;
    if (last === 0 && !wasFolded) last = 1;
    const part = document.createElement("span");
    part.textContent = `${inEnglish(LINE[last])} · `;
    line.append(part);
  }

  function fill() {
    const folded = isFolded();
    if (folded && !wasFolded) last = LINE.length - 1;
    wasFolded = folded;
    while (line.offsetWidth - shift < lcd.clientWidth + 8) addPart();
  }

  fill();
  if (reducedMotion.matches) return;

  let time = performance.now();
  const tick = (now) => {
    shift += (SPEED * Math.min(Math.max(now - time, 0), 100)) / 1000;
    time = now;
    const first = line.firstElementChild;
    if (shift >= first.offsetWidth) {
      shift -= first.offsetWidth;
      first.remove();
    }
    fill();
    line.style.transform = `translateX(${-shift}px)`;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
