import { reducedMotion } from "../core/media.js";

// Some letters of a new screen turn over a couple of times and settle while the screen is arriving
const STEP = 38;
const MAX_LETTERS = 6;
const SKIP = ".lcd, kbd, svg, .screen b, .readout b, .year h3, .ribbon, .slab-plate";
const ALPHABETS = [
  "abcdefghijklmnopqrstuvwxyz",
  "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  "абвгдежзийклмнопрстуфхцчшщъыьэюя",
  "АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ",
  "0123456789",
];

const runs = new WeakMap();
const randomOf = (symbols) => symbols[Math.floor(Math.random() * symbols.length)];

// A letter is replaced only by letters of the same width, so the line keeps its length
let twins = null;

function measureTwins() {
  const pen = document.createElement("canvas").getContext("2d");
  pen.font = `400 100px ${getComputedStyle(document.body).fontFamily}`;
  twins = new Map();
  for (const alphabet of ALPHABETS) {
    const letters = [...alphabet].map((letter) => [letter, pen.measureText(letter).width]);
    for (const [letter, width] of letters) {
      const same = letters.filter(([, other]) => Math.abs(width - other) < 0.8);
      if (same.length > 1) twins.set(letter, same.map(([twin]) => twin).join(""));
    }
  }
}

function textNodesOf(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  return nodes;
}

// Turns every soft line break of a paragraph into a real one until the letters settle.
// Otherwise a letter wider by a hair would throw a word to the next line and back
function holdLines(paragraph) {
  const nodes = textNodesOf(paragraph).map((node) => ({ node, text: node.nodeValue }));
  const range = document.createRange();
  let lineBottom = null;

  const held = nodes.map(({ node, text }) =>
    text.replace(/(\s?)(\S+)/g, (match, space, word, index) => {
      const start = index + space.length;
      range.setStart(node, start);
      range.setEnd(node, start + 1);
      const { bottom } = range.getBoundingClientRect();
      const isNewLine = lineBottom !== null && bottom > lineBottom + 6;
      lineBottom = bottom;
      return isNewLine ? `\n${word}` : match;
    }),
  );
  // A break inside a word can't be held this way, such a paragraph stays as it is
  if (held.some((text, i) => text.length !== nodes[i].text.length)) return () => {};

  nodes.forEach(({ node }, i) => (node.nodeValue = held[i]));
  paragraph.style.whiteSpace = "pre";
  return () => {
    nodes.forEach(({ node, text }) => (node.nodeValue = text));
    paragraph.style.whiteSpace = "";
  };
}

function pickLetters(text, { limit, share, timing }) {
  const letters = [];
  for (let index = 0; index < text.length && letters.length < limit; index++) {
    const symbols = twins.get(text[index]);
    if (symbols && Math.random() < share) letters.push({ index, symbols, ...timing(index, text) });
  }
  return letters;
}

function play(root, jobs, lastMoment) {
  if (!jobs.length) return;
  const long = jobs
    .filter(({ text }) => text.length > 40)
    .map(({ node }) => node.parentElement.closest("p"));
  const start = performance.now();
  let releases = null;
  let lastFrame = -1;
  let finished = false;

  const finish = () => {
    if (finished) return;
    finished = true;
    jobs.forEach(({ node, text }) => (node.nodeValue = text));
    releases?.forEach((release) => release());
  };
  runs.set(root, finish);

  const tick = (now) => {
    if (finished) return;
    if (!releases) {
      releases = [...new Set(long)].filter(Boolean).map(holdLines);
      jobs.forEach((job) => (job.held = job.node.nodeValue));
    }
    const time = now - start;
    const frame = Math.floor(time / STEP);
    if (frame !== lastFrame) {
      lastFrame = frame;
      for (const { node, held, letters } of jobs) {
        const symbols = held.split("");
        for (const { index, symbols: twinsOfLetter, from, to } of letters)
          if (time >= from && time < to) symbols[index] = randomOf(twinsOfLetter);
        node.nodeValue = symbols.join("");
      }
    }
    if (time < lastMoment) requestAnimationFrame(tick);
    else finish();
  };
  requestAnimationFrame(tick);

  // A background tab holds the frames, the text has to settle anyway
  setTimeout(finish, lastMoment + 120);
}

const isReady = () => {
  if (reducedMotion.matches || document.fonts.status !== "loaded") return false;
  if (!twins) measureTwins();
  return true;
};

export const settleLetters = (root) => runs.get(root)?.();

// A new screen: most letters turn while it moves, a few late ones after it has stopped
export function flipLetters(root, { share = 0.2, span = 240, delay = 0, late = 0 } = {}) {
  if (!root) return;
  settleLetters(root);
  if (!isReady()) return;

  const timing = () => {
    const isLate = Math.random() < late;
    const from = delay + (isLate ? span + 80 + Math.random() * 60 : Math.random() ** 1.2 * span);
    const turns = (isLate ? 1 : 2) + Math.round(Math.random());
    return { from, to: from + turns * STEP };
  };
  const jobs = textNodesOf(root)
    .filter((node) => node.nodeValue.trim() && !node.parentElement.closest(SKIP))
    .map((node) => ({
      node,
      text: node.nodeValue,
      letters: pickLetters(node.nodeValue, { limit: MAX_LETTERS, share, timing }),
    }))
    .filter(({ letters }) => letters.length);
  const lastMoment = Math.max(0, ...jobs.flatMap(({ letters }) => letters.map(({ to }) => to)));
  play(root, jobs, lastMoment);
}

// A new language: all letters of the changed texts turn, the words settle from left to right
export function turnTexts(root, nodes) {
  if (!isReady()) return;
  const timing = (index, text) => ({ from: 0, to: 70 + (320 * index) / text.length });
  const jobs = [...nodes]
    .filter((node) => node.nodeValue.trim() && !node.parentElement.closest(SKIP))
    .map((node) => ({
      node,
      text: node.nodeValue,
      letters: pickLetters(node.nodeValue, { limit: Infinity, share: 0.9, timing }),
    }));
  play(root, jobs, 400);
}
