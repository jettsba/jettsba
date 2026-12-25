import { reducedMotion } from "../core/media.js";
import { rectOf } from "../core/scale.js";
import { springStep } from "./spring.js";

// A plate under the selected item. Each of its four sides has its own spring:
// the leading one is stiff, the trailing one is soft, so the plate stretches on the way
const LEADING = 95;
const TRAILING = 32;
const DIAGONAL = 40;

const plates = new WeakMap();

// Sides of the target inside the container: left, top, right, bottom
function sidesOf(container, target) {
  const box = rectOf(container);
  const rect = rectOf(target);
  const left = rect.left - box.left - container.clientLeft + container.scrollLeft;
  const top = rect.top - box.top - container.clientTop + container.scrollTop;
  return [left, top, left + rect.width, top + rect.height];
}

function paint({ element, position: [left, top, right, bottom] }) {
  element.style.transform = `translate(${left}px, ${top}px)`;
  element.style.width = `${right - left}px`;
  element.style.height = `${bottom - top}px`;
}

function settle(plate) {
  cancelAnimationFrame(plate.frame);
  plate.frame = 0;
  plate.position = sidesOf(plate.container, plate.target);
  plate.velocity = [0, 0, 0, 0];
  paint(plate);
}

function createPlate(container) {
  const element = document.createElement("i");
  element.className = "highlight";
  element.setAttribute("aria-hidden", "true");
  container.append(element);

  const plate = { element, container, target: null, position: null, velocity: null, frame: 0 };
  plate.observer = new ResizeObserver(() => {
    if (plate.target?.isConnected && !plate.frame) settle(plate);
  });
  plate.observer.observe(container);
  plates.set(container, plate);
  return plate;
}

function tick(plate, now) {
  if (!plate.target?.isConnected) return void (plate.frame = 0);
  const seconds = Math.min((now - plate.time) / 1000, 0.05);
  plate.time = now;

  const goal = sidesOf(plate.container, plate.target);
  let moving = false;
  goal.forEach((side, i) => {
    const step = springStep(
      plate.position[i],
      plate.velocity[i],
      side,
      plate.stiffness[i],
      seconds,
    );
    [plate.position[i], plate.velocity[i]] = step;
    if (Math.abs(step[0] - side) > 0.25 || Math.abs(step[1]) > 6) moving = true;
  });

  if (!moving) return settle(plate);
  paint(plate);
  plate.frame = requestAnimationFrame((time) => tick(plate, time));
}

function stiffnessFor(from, to) {
  const dx = to[0] + to[2] - from[0] - from[2];
  const dy = to[1] + to[3] - from[1] - from[3];
  if (Math.abs(dx) > 8 && Math.abs(dy) > 8) return Array(4).fill(DIAGONAL);
  const side = (distance, leads) => (Math.abs(distance) < 1 || leads ? LEADING : TRAILING);
  return [side(dx, dx < 0), side(dy, dy < 0), side(dx, dx > 0), side(dy, dy > 0)];
}

export function moveHighlight(container, target, { instant = false } = {}) {
  const plate = plates.get(container) ?? createPlate(container);
  if (plate.target !== target) {
    if (plate.target) plate.observer.unobserve(plate.target);
    if (target) plate.observer.observe(target);
    plate.target = target;
  }

  const wasShown = plate.element.classList.contains("on");
  plate.element.classList.toggle("on", !!target);
  if (!target) return;
  plate.element.style.borderRadius = getComputedStyle(target).borderRadius;
  if (instant || !wasShown || reducedMotion.matches) return settle(plate);

  plate.stiffness = stiffnessFor(plate.position, sidesOf(container, target));
  if (plate.frame) return;
  plate.time = performance.now();
  plate.frame = requestAnimationFrame((time) => tick(plate, time));
}
