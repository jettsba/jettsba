import person from "../data/person.js";
import { escapeHtml } from "../core/html.js";
import { duration, say, word } from "../core/i18n.js";
import { monthsOf } from "../core/dates.js";
import { contactIcon } from "./dots.js";
import { showMessage } from "./lcd.js";

export function profileHtml() {
  const experience = duration(monthsOf({ from: person.since }), { full: true });
  return `
    <h1 class="profile-name">${escapeHtml(say(person.name)).replace(" ", " <br>")}</h1>
    <p class="profile-role mono">${escapeHtml(say(person.role))} · ${escapeHtml(person.focus)}</p>
    <dl class="facts mono">
      <div><dt>${word("handle")}</dt><dd>@${escapeHtml(person.handle)}</dd></div>
      <div><dt>${word("experience")}</dt><dd>${experience}</dd></div>
      <div><dt>${word("location")}</dt><dd>${escapeHtml(say(person.location))}</dd></div>
      <div><dt>${word("status")}</dt><dd><i class="led on"></i>${escapeHtml(say(person.status))}</dd></div>
    </dl>
    <div class="grille" aria-hidden="true"></div>`;
}

function contactHtml({ id, label, value, href: address }) {
  const href = say(address);
  const isMail = id === "email";
  const hint = href.startsWith("https:") ? href.replace(/^https:\/\/(www\.)?|\/$/g, "") : value;
  return `
    <a class="contact contact-${id}" href="${href}" aria-label="${escapeHtml(say(label))}"
      ${isMail ? "" : 'target="_blank" rel="noopener"'} data-hint="${escapeHtml(hint)}">
      <span class="cap">${contactIcon(id)}</span>
      <span class="mono">${escapeHtml(say(label))}</span>
    </a>`;
}

export const contactsHtml = () => `
  <div class="label mono">
    ${word("contactMe")}
    <button class="lang-mini" type="button" data-lang-toggle aria-label="English / Русский"><span>En</span> / <span>Ru</span></button>
  </div>
  <div class="contact-list">${person.links.map(contactHtml).join("")}</div>`;

export function startContactHints() {
  document.addEventListener("pointerover", ({ target }) => {
    const contact = target.closest(".contact");
    if (contact) showMessage(contact.dataset.hint);
  });
}
