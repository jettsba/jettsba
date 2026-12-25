import { layers } from "../data/stack.js";
import { toolsOfLayer } from "../core/catalog.js";
import { escapeHtml, twoDigits } from "../core/html.js";
import { say } from "../core/i18n.js";
import { linkTo } from "../core/router.js";
import { setTexture } from "../effects/texture.js";
import { toolIcon } from "./dots.js";

// Percent of the side of a slab
export const THICKNESS = 4.5;
const CORNER = 3.4;

const TILE = 8;
const PEGS = [
  { variable: "--peg", color: "rgb(0 0 0 / 0.15)", radius: 0.13 },
  { variable: "--peg-dark", color: "rgb(255 255 255 / 0.15)", radius: 0.13 },
  { variable: "--peg-ink", color: "#a9aaa6", radius: 0.25 },
];

for (const { variable, color, radius } of PEGS) {
  setTexture(variable, {
    width: TILE,
    height: TILE,
    density: 32,
    draw(context) {
      context.fillStyle = color;
      for (let i = 0; i < TILE * TILE; i++) {
        context.beginPath();
        context.arc((i % TILE) + 0.5, Math.floor(i / TILE) + 0.5, radius, 0, Math.PI * 2);
        context.fill();
      }
    },
  });
}

export const isBase = (layer) => layer === layers.at(-1);
const layerNumber = (layer) => twoDigits(layers.length - 1 - layers.indexOf(layer));

// The side of a slab: a rounded square pulled down the screen. On the tilted plane "down" is a step
// to the left and down, so the outline goes to (-depth, depth)
function sidePath(depth) {
  const r = CORNER;
  const cut = r - r / Math.SQRT2;
  return [
    `M${cut} ${cut}`,
    `L${cut - depth} ${cut + depth}`,
    `A${r} ${r} 0 0 0 ${-depth} ${r + depth}`,
    `V${100 - r + depth}`,
    `A${r} ${r} 0 0 0 ${r - depth} ${100 + depth}`,
    `H${100 - r - depth}`,
    `A${r} ${r} 0 0 0 ${100 - cut - depth} ${100 - cut + depth}`,
    `L${100 - cut} ${100 - cut}`,
  ].join("");
}

// The gradient breaks at the front corner: the left side is lighter than the right one
const edgeHtml = ({ id }) => `
  <svg class="slab-edge" viewBox="-6 -6 112 112" aria-hidden="true">
    <linearGradient id="edge-${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="100">
      <stop offset="0" class="e1"/><stop offset="0.485" class="e2"/><stop offset="0.515" class="e3"/><stop offset="1" class="e4"/>
    </linearGradient>
    <path d="${sidePath(THICKNESS)}Z" fill="url(#edge-${id})"/>
    <path class="seam" d="${sidePath(THICKNESS * 0.52)}"/>
  </svg>`;

const toolClass = (tool, className) => `class="${className} ${tool.daily ? "daily" : ""}"`;

const blankKeyHtml = (tool) =>
  `<i ${toolClass(tool, "tool-key")} data-tool="${tool.id}"><span class="cap"></span></i>`;

const toolKeyHtml = (tool) => `
  <a ${toolClass(tool, "tool-key")} data-tool="${tool.id}" ${linkTo(`stack/${tool.id}`)} tabindex="-1">
    <span class="cap">${toolIcon(tool.id)}<em>${escapeHtml(tool.name)}</em></span>
  </a>`;

// A slab has two faces, one over the other: the lower one for the pile, its keys are blank and their
// sides go sideways, and the front one for the full face view. A turn shows only the second one
function faceHtml(layer, isFront) {
  const tools = toolsOfLayer(layer.id);
  const keysClass = tools.length < 4 ? "single-row" : "";
  const shade = isFront || layer === layers[0] ? "" : '<i class="slab-shade"></i>';
  return `
    <div class="slab-face ${isFront ? "front" : ""}">
      <p class="slab-name mono"><b>${layerNumber(layer)}</b>${escapeHtml(say(layer.label))}</p>
      <i class="slab-pegs"></i>
      <i class="slab-grille"></i>
      <i class="slab-hole ${layer === layers[0] ? "end" : ""}"></i>
      <div class="slab-keys ${keysClass}" style="--columns: ${tools.length % 3 ? 2 : 3}">
        ${tools.map(isFront ? toolKeyHtml : blankKeyHtml).join("")}
      </div>
      ${shade}
    </div>`;
}

export const slabHtml = (layer) => `
  <div class="slab ${isBase(layer) ? "base" : ""}" data-layer="${layer.id}">
    <div class="slab-plate">${edgeHtml(layer)}${faceHtml(layer, false)}${faceHtml(layer, true)}</div>
    ${layer === layers[0] ? "" : '<i class="slab-pin"></i>'}
  </div>`;

export const layerRowHtml = (layer) => `
  <section class="layer-row ${isBase(layer) ? "base" : ""}" data-layer="${layer.id}">
    <p class="mono"><b>${layerNumber(layer)}</b> ${escapeHtml(say(layer.label))}</p>
    <div class="chips small">${toolsOfLayer(layer.id)
      .map(
        (tool) =>
          `<a ${toolClass(tool, "chip")} data-tool="${tool.id}" ${linkTo(`stack/${tool.id}`)}>${escapeHtml(tool.name)}</a>`,
      )
      .join("")}</div>
  </section>`;
