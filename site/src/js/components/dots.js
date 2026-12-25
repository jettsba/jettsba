import { ARROW_DOTS, CONTACT_DOTS, PERCENT_DOTS, TOOL_DOTS } from "../data/dot-icons.js";

// Icons are bitmaps: "." is empty, 1 to 9 is how much of its cell a dot covers
const radiusOf = (weight) => +(0.42 * Math.min(1, Math.sqrt((weight / 9) * 1.15))).toFixed(3);

const mapDots = (rows, draw) =>
  rows
    .flatMap((row, y) => [...row].map((weight, x) => (weight === "." ? "" : draw(x, y, +weight))))
    .join("");

const svg = (rows, className, content) =>
  `<svg class="${className}" viewBox="0 0 ${rows[0].length} ${rows.length}" fill="currentColor" aria-hidden="true">${content}</svg>`;

const circles = (rows, radius = radiusOf) =>
  mapDots(
    rows,
    (x, y, weight) => `<circle cx="${x + 0.5}" cy="${y + 0.5}" r="${radius(weight)}"/>`,
  );

const circlePath = (x, y, weight) => {
  const r = radiusOf(weight);
  const width = +(r * 2).toFixed(3);
  const arc = `a${r} ${r} 0 1 0`;
  return `M${+(x + 0.5 - r).toFixed(3)} ${y + 0.5}${arc} ${width} 0${arc} ${-width} 0`;
};

export const contactIcon = (id) => svg(CONTACT_DOTS[id], "contact-icon", circles(CONTACT_DOTS[id]));

// Dots of a tool go in one path: its key flies with the slab, and Safari repaints
// hundreds of separate circles too slowly
export const toolIcon = (id) =>
  svg(TOOL_DOTS[id], "tool-icon", `<path d="${mapDots(TOOL_DOTS[id], circlePath)}"/>`);

export const backArrow = svg(
  ARROW_DOTS,
  "back-arrow",
  circles(ARROW_DOTS, () => 0.44),
);

// The percent sign of Doto looks like a cross, this one stands on the same 5x7 grid as its digits
export const percentSign = svg(
  PERCENT_DOTS,
  "percent",
  mapDots(
    PERCENT_DOTS,
    (x, y) => `<rect x="${x + 0.05}" y="${y + 0.05}" width="0.9" height="0.9"/>`,
  ),
);
