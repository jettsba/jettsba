import sections from "../data/sections.js";
import { escapeHtml } from "../core/html.js";
import { say } from "../core/i18n.js";
import { linkTo } from "../core/router.js";
import { moveHighlight } from "../effects/highlight.js";

export const menuHtml = () => `
  <ul>${sections
    .map(
      ({ id, label }, i) => `
        <li>
          <a class="menu-row" ${linkTo(id)}>
            <span class="menu-key">${i + 1}</span>
            <span class="menu-label">${escapeHtml(say(label))}</span>
            <i class="led"></i>
          </a>
        </li>`,
    )
    .join("")}</ul>`;

export function selectMenuRow(section, { instant }) {
  const menu = document.getElementById("menu");
  menu.querySelectorAll(".menu-row").forEach((row) => {
    row.setAttribute("aria-current", row.dataset.go === section);
  });
  moveHighlight(menu, menu.querySelector('[aria-current="true"]'), { instant });
}

export function translateMenu() {
  sections.forEach(({ id, label }) => {
    document.querySelector(`#menu [data-go="${id}"] .menu-label`).textContent = say(label);
  });
}
