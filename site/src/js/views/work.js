import projects from "../data/projects.js";
import { copyText } from "../core/clipboard.js";
import { yearsText } from "../core/dates.js";
import { escapeHtml, twoDigits, whenIdle } from "../core/html.js";
import { kindName, say } from "../core/i18n.js";
import { linkTo } from "../core/router.js";
import { coverHtml } from "../components/cover.js";
import { mountAlbums, mountGallery, preloadFirstShot } from "../components/gallery.js";
import { showMessage } from "../components/lcd.js";
import { projectHtml, projectInspectorHtml } from "./project.js";

const cardHtml = (project, i) => `
  <a class="card ${project.kind}" ${linkTo(`work/${project.id}`)}>
    <div class="card-top mono"><span>${twoDigits(i + 1)}</span><i class="led"></i></div>
    <div class="card-art">${coverHtml(project)}</div>
    <div class="card-body">
      <b>${escapeHtml(say(project.title))}</b>
      <span class="mono">${kindName(project)} · ${yearsText(project)}</span>
    </div>
    <div class="card-foot mono">${escapeHtml(say(project.note))}</div>
  </a>`;

// The first shot of every project is loaded one by one while the browser has nothing else to do
function preloadProjects([project, ...rest]) {
  if (!project) return;
  whenIdle(async () => {
    await preloadFirstShot(project);
    preloadProjects(rest);
  });
}

export default {
  html: (project) =>
    project ? projectHtml(project) : `<div class="cards">${projects.map(cardHtml).join("")}</div>`,

  inspectorHtml: projectInspectorHtml,

  mount(root, project) {
    if (!project) return void setTimeout(preloadProjects, 1000, projects);
    mountGallery(root, project);
    mountAlbums(root, project);
    document.querySelector("[data-copy-link]").addEventListener("click", async () => {
      showMessage((await copyText(location.href)) ? "Link copied" : "Copy failed");
    });
  },
};
