import { formatNumber, lang } from "../core/i18n.js";
import { reducedMotion } from "../core/media.js";

// Text is dialled like on a counter: symbols change and stop one after another from left to right
const FRAME = 33;
const DIGITS = "0123456789";
const DISPLAY_LETTERS = {
  en: "ABCDEFGHJKLMNPRSTUVWXYZ",
  ru: "АБВГДЕЖЗИКЛМНОПРСТУФХЦЧЭЮЯ",
};
const LETTERS = { en: "abcdefghkmnoprstuvwxyz", ru: "абвгдежзиклмнопрстуфхцчшэюя" };

const running = new WeakMap();
const randomOf = (symbols) => symbols[Math.floor(Math.random() * symbols.length)];

function randomLike(symbol) {
  if (/\d/.test(symbol)) return randomOf(DIGITS);
  if (/[a-z]/i.test(symbol)) return randomOf(DISPLAY_LETTERS.en);
  if (/[а-я]/i.test(symbol)) return randomOf(DISPLAY_LETTERS.ru);
  return symbol;
}

const randomLetter = (symbol) =>
  /[\s.,·:()\-\d%+]/.test(symbol) ? symbol : randomOf(LETTERS[lang]);

export const stopRolling = (element) => cancelAnimationFrame(running.get(element));

function roll(element, text, time, replace) {
  stopRolling(element);
  if (reducedMotion.matches) return void (element.textContent = text);

  const start = performance.now();
  let lastFrame = -1;
  const tick = (now) => {
    const progress = Math.min((now - start) / time, 1);
    const frame = Math.floor((now - start) / FRAME);
    if (frame !== lastFrame || progress === 1) {
      lastFrame = frame;
      const ready = Math.floor(Math.max(progress, 0) * text.length);
      element.textContent = text.slice(0, ready) + Array.from(text.slice(ready), replace).join("");
    }
    if (progress < 1) running.set(element, requestAnimationFrame(tick));
  };
  running.set(element, requestAnimationFrame(tick));
}

export const rollDisplay = (element, text, time = 360) => roll(element, text, time, randomLike);
export const rollWords = (element, text, time = 380) => roll(element, text, time, randomLetter);

export function rollNumbers(root) {
  root.querySelectorAll("[data-number]").forEach((element, i) => {
    setTimeout(() => rollDisplay(element, formatNumber(element.dataset.number)), 60 + i * 40);
  });
}
