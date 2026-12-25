import { ARTBOARD_TOOLS } from "./cover-tools.js";

export const tileHtml = ({ id, icon }) =>
  `<span class="tile" aria-hidden="true"><img src="/projects/${id}/${icon}" alt=""></span>`;

// The icon of a project with its own pattern on both sides, the left wing is the same drawing mirrored.
// Which wings are visible is decided in work.css
export function coverHtml(project) {
  const pattern = project.cover(ARTBOARD_TOOLS);
  const wing = (side) => `<svg class="cover-wing ${side}" viewBox="0 0 200 100">${pattern}</svg>`;
  return `<div class="cover" aria-hidden="true">${wing("left")}${tileHtml(project)}${wing("right")}</div>`;
}
