import { collections, findTool, neighbour } from "../core/catalog.js";
import { escapeHtml, twoDigits } from "../core/html.js";
import { kindName, say, starsText, word } from "../core/i18n.js";
import { linkTo } from "../core/router.js";
import { tileHtml } from "./cover.js";

// Parts of the side panel that its sections share
export const labelHtml = (text) => `<p class="label mono">${text}</p>`;

export const factsHtml = (rows) =>
  `<dl class="facts mono">${rows
    .filter(Boolean)
    .map(
      ([name, value, attribute = ""]) =>
        `<div><dt>${escapeHtml(name)}</dt><dd ${attribute}>${escapeHtml(value)}</dd></div>`,
    )
    .join("")}</dl>`;

// Every chip opens the tool in Stack, and there the same project is listed back
export const toolChipsHtml = (item, label) => `
  ${labelHtml(label)}
  <div class="chips small">${item.stack
    .map(findTool)
    .map(({ id, name }) => `<a class="chip" ${linkTo(`stack/${id}`)}>${escapeHtml(name)}</a>`)
    .join("")}</div>
  ${item.also ? `<p class="also mono">+ ${item.also.map(escapeHtml).join(" · ")}</p>` : ""}`;

const linkHtml = ({ label, href, stars }) => `
  <a class="key wide" href="${href}" target="_blank" rel="noopener">
    <span>${escapeHtml(say(label))}${stars ? ` · <span data-stars>${starsText(stars)}</span>` : ""}</span>
    <span>↗</span>
  </a>`;

export const linksHtml = (links = []) =>
  links.length
    ? `${labelHtml(word("links"))}<div class="links">${links.map(linkHtml).join("")}</div>`
    : "";

export const projectLinkHtml = (project) => `
  <a class="project-link" ${linkTo(`work/${project.id}`)}>
    ${tileHtml(project)}
    <span><b>${escapeHtml(say(project.title))}</b><small class="mono">${kindName(project)}</small></span>
  </a>`;

export const nextHtml = (label, project) =>
  `<div class="inspector-next">${labelHtml(label)}${projectLinkHtml(project)}</div>`;

export function pagerHtml(section, item) {
  const list = collections[section];
  const key = (step, sign, label) =>
    `<a class="key" ${linkTo(`${section}/${neighbour(list, item, step).id}`)} aria-label="${label}">${sign}</a>`;
  const place = `${twoDigits(list.indexOf(item) + 1)}/${twoDigits(list.length)}`;
  return `
    <div class="pager">
      ${key(-1, "◀", word("previous"))}<span class="mono">${place}</span>${key(1, "▶", word("next"))}
    </div>`;
}
