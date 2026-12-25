// What the patterns in projects/<id>/project.js are drawn with. All of them share one field of dots,
// x goes from the icon outwards, y from 0 to 100, and every pattern has one orange accent
const INK = "var(--ink)";
const HOT = "var(--orange)";
const ROWS = 11;
const COLS = 34;
const STEP = 6;
const BAR = 3.2;
const REST = 0.8;
const CX = -29;

const range = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join("");
const colX = (col) => 1.5 + col * STEP;
const rowY = (row) => 20 + row * STEP;

const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const lines = (path, color, width) =>
  `<path d="${path}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;

// A dot in every cell, a zero radius leaves the cell empty
const field = (radiusAt) =>
  range(COLS, (col) =>
    range(ROWS, (row) => {
      const radius = radiusAt(col, row);
      return radius ? dot(colX(col), rowY(row), radius.toFixed(2), INK) : "";
    }),
  );

export const ARTBOARD_TOOLS = {
  INK,
  HOT,
  ROWS,
  COLS,
  STEP,
  BAR,
  REST,
  CX,
  range,
  dot,
  lines,
  colX,
  rowY,
  field,
};
