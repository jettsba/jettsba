// :active lasts exactly as long as the finger is down, and a quick tap ends before the key has gone in.
// The class holds the key at the bottom for at least MIN_PRESS
const KEYS = ".key, .chip, .contact, .menu-row, .tool-key";
const MIN_PRESS = 90;
const timers = new WeakMap();

let pressed = null;
let pressedAt = 0;

function press(event) {
  const key = event.button === 0 && event.target.closest(KEYS);
  if (!key) return;
  clearTimeout(timers.get(key));
  key.classList.add("down");
  pressed = key;
  pressedAt = performance.now();
}

function release() {
  if (!pressed) return;
  const key = pressed;
  const rest = Math.max(0, MIN_PRESS - (performance.now() - pressedAt));
  timers.set(
    key,
    setTimeout(() => key.classList.remove("down"), rest),
  );
  pressed = null;
}

export function startKeys() {
  document.addEventListener("pointerdown", press);
  document.addEventListener("pointerup", release);
  document.addEventListener("pointercancel", release);
  // A link that looks like a key is not dragged as a ghost
  document.addEventListener("dragstart", (event) => {
    if (event.target.closest?.(KEYS)) event.preventDefault();
  });
}
