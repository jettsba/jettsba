import projects from "../data/projects.js";
import sections from "../data/sections.js";
import { layers } from "../data/stack.js";
import { projectsWithTool } from "../core/catalog.js";
import { escapeHtml } from "../core/html.js";
import { say, word } from "../core/i18n.js";
import { linkTo } from "../core/router.js";
import { backBarHtml } from "../components/back-bar.js";
import { labelHtml, projectLinkHtml } from "../components/inspector.js";
import { isBase, layerRowHtml, slabHtml } from "../components/slab.js";
import { createScene } from "./stack-scene.js";

const sectionName = sections.find(({ id }) => id === "stack").label;

let scene = null;

const projectKeyHtml = ({ id, title }) =>
  `<button class="key" data-project="${id}" aria-pressed="false">${escapeHtml(say(title))}</button>`;

const wireHtml = (layer) =>
  `<g class="${isBase(layer) ? "base" : ""}" data-layer="${layer.id}"><path/><circle r="3"/></g>`;

export default {
  // The slabs go from the bottom up, so the upper one covers the lower one by itself
  html: (tool) => `
    ${backBarHtml("stack")}
    <section class="layers still ${tool ? "opened settled" : ""}" aria-label="${escapeHtml(say(sectionName))}">
      <div class="layers-bar">
        <div class="layers-filter" role="group" aria-label="${word("showProject")}">${projects.map(projectKeyHtml).join("")}</div>
      </div>
      <div class="layers-back"><a class="key" ${linkTo("stack")}><span aria-hidden="true">◀</span> ${word("back")} <kbd>Esc</kbd></a></div>
      <div class="layers-body">
        <div class="layers-scene">
          <i class="layers-ground"></i>
          <svg class="layers-lines" aria-hidden="true">${layers.map(wireHtml).join("")}</svg>
          ${layers.map(slabHtml).reverse().join("")}
        </div>
        <div class="layers-list">${layers.map(layerRowHtml).join("")}</div>
      </div>
    </section>`,

  inspectorHtml: (tool) => `
    <div class="panel inspector-card tool-card boot">
      <h3>${escapeHtml(tool.name)}</h3>
      ${labelHtml(word("usedIn"))}
      <ul class="project-links">${projectsWithTool(tool)
        .map((project) => `<li>${projectLinkHtml(project)}</li>`)
        .join("")}</ul>
    </div>`,

  mount(root, tool, delay) {
    scene = createScene(root.querySelector(".layers"), tool, delay);
  },

  select(tool) {
    scene.open(tool);
  },
};
