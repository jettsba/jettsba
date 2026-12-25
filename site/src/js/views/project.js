import projects from "../data/projects.js";
import { findProject, neighbour } from "../core/catalog.js";
import { dayText, fullPeriod } from "../core/dates.js";
import { escapeHtml } from "../core/html.js";
import { formatNumber, kindName, say, starsText, word } from "../core/i18n.js";
import { linkTo } from "../core/router.js";
import { tileHtml } from "../components/cover.js";
import { backArrow } from "../components/dots.js";
import { galleryHtml } from "../components/gallery.js";
import * as inspector from "../components/inspector.js";
import { readoutsHtml, statText } from "../components/readouts.js";
import { rollDisplay } from "../effects/roll.js";

// How the calls of Void got connected, one stripe is two percent
function meterHtml(connectivity) {
  const stripes = connectivity.flatMap(({ value }, i) => Array(Math.round(value / 2)).fill(i));
  const bar = stripes.map((share, i) => `<i class="share-${share}" style="--i: ${i}"></i>`);
  const legend = connectivity.map(
    ({ value, label }, i) =>
      `<span><i class="share-${i}"></i>${value}% ${escapeHtml(say(label))}</span>`,
  );
  return `
    <div class="meter-bar">${bar.join("")}</div>
    <div class="meter-legend mono">${legend.join("")}<span class="muted">${word("howConnected")}</span></div>`;
}

const statsHtml = ({ stats, connectivity }) =>
  stats.length
    ? `
      <div class="project-stats">
        ${readoutsHtml(stats)}
        ${connectivity ? `<div class="meter">${meterHtml(connectivity)}</div>` : ""}
      </div>`
    : "";

// [labels](labels) in a text is a word that opens an album
const withAlbums = (text) =>
  escapeHtml(text).replace(
    /\[(.+?)\]\((\w+)\)/g,
    '<button class="album" data-album="$2">$1</button>',
  );

export const projectHtml = (project) => `
  <article class="project">
    <div class="project-head">
      <div class="project-keys">
        <button class="key facts-key" data-facts>${word("specSheet")}</button>
        <a class="key" ${linkTo("work")}>${backArrow}<span>${word("back")}</span> <kbd>Esc</kbd></a>
      </div>
      <h2>${escapeHtml(say(project.title))}</h2>
      <p class="muted">${escapeHtml(say(project.tagline))}</p>
    </div>
    ${galleryHtml(project)}
    ${statsHtml(project)}
    <div class="project-text">
      <p class="lead">${escapeHtml(say(project.lead))}</p>
      <dl>${say(project.points)
        .map(
          ([name, text]) => `<div><dt>${escapeHtml(name)}</dt><dd>${withAlbums(text)}</dd></div>`,
        )
        .join("")}</dl>
    </div>
  </article>`;

export const projectInspectorHtml = (project) => `
  <div class="panel inspector-card boot">
    <div class="inspector-top">
      ${tileHtml(project)}
      <div>${inspector.labelHtml(word("specSheet"))}<h3>${escapeHtml(say(project.title))}</h3></div>
    </div>
    ${inspector.factsHtml([
      [word("kind"), kindName(project)],
      [word("period"), fullPeriod(project)],
      [word("role"), say(project.role)],
      project.statsDate && [word("statsDate"), dayText(project.statsDate), "data-stats-date"],
    ])}
    ${inspector.labelHtml(word("whatIDid"))}
    <ul class="scope mono">${say(project.scope)
      .map((text) => `<li><i class="led on"></i>${escapeHtml(text)}</li>`)
      .join("")}</ul>
    ${inspector.toolChipsHtml(project, word("builtWith"))}
    ${inspector.linksHtml(project.links)}
    ${inspector.nextHtml(word("nextProject"), neighbour(projects, project, 1))}
    <div class="inspector-foot">
      <button class="key" data-copy-link>${word("copyLink")}</button>
      ${inspector.pagerHtml("work", project)}
    </div>
  </div>`;

// On a small tablet the spec sheet lies over the stage: a key opens it, a click past it closes it
document.addEventListener("click", ({ target }) => {
  if (target.closest(".inspector")) return;
  const isOpen = document.body.classList.contains("facts-on");
  document.body.classList.toggle("facts-on", !!target.closest("[data-facts]") && !isOpen);
});
addEventListener("route", () => document.body.classList.remove("facts-on"));

/* Fresh numbers of Void */

addEventListener("void-stats", () => {
  const meter = document.querySelector(".project .meter");
  if (!meter) return;
  const { stats, connectivity, statsDate } = findProject("void");
  document.querySelectorAll(".project .readout b").forEach((element, i) => {
    element.dataset.number = statText(stats[i]);
    rollDisplay(element, formatNumber(element.dataset.number));
  });
  meter.innerHTML = meterHtml(connectivity);
  document.querySelector("[data-stats-date]").textContent = dayText(statsDate);
});

addEventListener("void-stars", () => {
  const element = document.querySelector("[data-stars]");
  const github = findProject("void").links.find((link) => link.stars);
  if (element) element.textContent = starsText(github.stars);
});
