import { desktop } from "./media.js";

// On a desktop the whole device is drawn on a canvas of its own size and scaled to the window,
// like a slide. Phones and small tablets live without it, on ordinary breakpoints
const BASE_WIDTH = 1120;
const BASE_WIDTH_UPRIGHT = 1080;
const BASE_HEIGHT = 850;
const MAX_HEIGHT = 1090;
const MAX_RATIO = 2;

export let scale = 1;

function fit() {
  const root = document.documentElement;
  const device = document.querySelector(".device");

  if (!desktop.matches) {
    scale = 1;
    root.classList.remove("scaled", "tall");
    root.style.removeProperty("--vh");
    root.style.removeProperty("--vw");
    device.style.cssText = "";
    return;
  }

  const windowWidth = root.clientWidth;
  const windowHeight = window.innerHeight;
  const upright = windowHeight > windowWidth;
  scale = Math.min(
    windowWidth / (upright ? BASE_WIDTH_UPRIGHT : BASE_WIDTH),
    windowHeight / BASE_HEIGHT,
  );
  const height = upright ? windowHeight / scale : Math.min(windowHeight / scale, MAX_HEIGHT);
  const width = Math.min(windowWidth / scale, height * MAX_RATIO);
  const left = (windowWidth - width * scale) / 2;
  const top = (windowHeight - height * scale) / 2;

  root.classList.add("scaled");
  root.classList.toggle("tall", upright);
  root.style.setProperty("--vh", `${height / 100}px`);
  root.style.setProperty("--vw", `${width / 100}px`);
  device.style.width = `${width}px`;
  device.style.height = `${height}px`;
  device.style.transform = `translate(${left}px, ${top}px) scale(${scale})`;
}

export function startScale() {
  fit();
  addEventListener("resize", fit);
}

// The box of an element in the pixels of the canvas, not of the window
export function rectOf(element) {
  const { left, top, right, bottom, width, height } = element.getBoundingClientRect();
  return {
    left: left / scale,
    top: top / scale,
    right: right / scale,
    bottom: bottom / scale,
    width: width / scale,
    height: height / scale,
  };
}
