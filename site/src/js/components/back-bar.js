import { word } from "../core/i18n.js";
import { linkTo } from "../core/router.js";
import { backArrow } from "./dots.js";

// Phones only: the way back is a key of its own above the panel
export const backBarHtml = (section) =>
  `<a class="key back-bar" ${linkTo(section)}>${backArrow}<span>${word("back")}</span></a>`;
