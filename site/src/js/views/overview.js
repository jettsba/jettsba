import sections from "../data/sections.js";
import person from "../data/person.js";
import { article, texts } from "../data/overview.js";
import { findProject } from "../core/catalog.js";
import { copyText } from "../core/clipboard.js";
import { escapeHtml } from "../core/html.js";
import { formatNumber, lang, say, word } from "../core/i18n.js";
import { phone, reducedMotion } from "../core/media.js";
import { linkTo } from "../core/router.js";
import { percentSign } from "../components/dots.js";
import { showMessage } from "../components/lcd.js";
import { rollDisplay, rollWords, stopRolling } from "../effects/roll.js";
import { mountXray, refreshXray } from "./xray.js";

const PANEL_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";
const LANGUAGES = ["en", "ru"];

/* Markup */

// The words of the overview are changed in place, data-t is the key of a text in data/overview.js
const textOf = (key) => texts[lang][key];
const textHtml = (key, tag = "span", className = "") =>
  `<${tag}${className && ` class="${className}"`} data-t="${key}">${escapeHtml(textOf(key))}</${tag}>`;

const numberHtml = (value) => {
  const isPercent = value.endsWith("%");
  const number = isPercent ? value.slice(0, -1) : value;
  return `<b><span data-number="${number}">${formatNumber(number)}</span>${isPercent ? percentSign : ""}</b>`;
};

const arrow = `<svg class="arrow" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 11.5l7-7M6 4.5h5.5V10"/></svg>`;

const copyIcon = `
  <span class="copy-icon" aria-hidden="true">
    <svg class="copy-sheets" viewBox="0 0 16 16"><rect x="5.5" y="5.5" width="8" height="8" rx="1.6"/><path d="M10.5 3.2V3.1c0-.9-.7-1.6-1.6-1.6H4.1c-.9 0-1.6.7-1.6 1.6v4.8c0 .9.7 1.6 1.6 1.6h.2"/></svg>
    <svg class="copy-tick" viewBox="0 0 16 16"><path d="M3.2 8.4l3.1 3.1 6.5-6.8" pathLength="1"/></svg>
  </span>`;

const voidNumbers = ({ stats, connected }) => [...stats.map(({ value }) => value), connected];

const connectionBarHtml = ({ connectivity }) =>
  connectivity
    .map(({ value }, i) => `<i class="share-${i}"></i>`.repeat(Math.round(value / 2)))
    .join("");

const headlineHtml = () => `
  <h2 class="headline" lang="${lang}">${textHtml("headline", "span", "headline-main")}
    <span class="headline-dim"><span class="line">${textHtml("dim1")}</span>
      <span class="line">${textHtml("dim2")}${textHtml("cutout", "span", "cutout")}${textHtml("dim3")}</span></span></h2>`;

const linkOf = (id) => person.links.find((link) => link.id === id);

// The key keeps the width of the longer label, otherwise the email next to it would move
const cvKeyHtml = ({ href }) => `
  <a class="key accent" href="${say(href)}" target="_blank" rel="noopener">
    <span class="fixed-width">${textHtml("cv")}${LANGUAGES.map(
      (language) => `<span aria-hidden="true">${texts[language].cv}</span>`,
    ).join("")}</span>
  </a>`;

const mailKeyHtml = ({ href, value }) => `
  <a class="key copy-mail" href="${href}" data-copy="${value}" data-t-label="copyMail" aria-label="${textOf("copyMail")}">
    <span>${value}</span>${copyIcon}
  </a>`;

const languageKeysHtml = () => `
  <div class="lang-keys" role="group" aria-label="${word("languageSwitch")}">${LANGUAGES.map(
    (language) =>
      `<button class="key" data-lang="${language}" aria-pressed="${language === lang}">${language.toUpperCase()}</button>`,
  ).join("")}</div>
  <button class="key lang-bar" type="button" data-lang-toggle aria-label="English / Русский"><span>English</span><i></i><span>Русский</span></button>`;

const screenHtml = ({ name, project, main, caption, row = [], bar = "" }) => `
  <a class="screen screen-${name}" ${linkTo(`work/${project}`)}>
    <span class="screen-title mono">${textHtml(name)}${arrow}</span>
    <span class="screen-main">${numberHtml(main)}${textHtml(caption, "span", "mono")}</span>
    ${row.length ? `<span class="screen-row">${row.map(([value, key]) => `<span>${numberHtml(value)}${textHtml(key, "i")}</span>`).join("")}</span>` : ""}
    ${bar && `<span class="screen-bar" aria-hidden="true">${bar}</span>`}
  </a>`;

function screensHtml() {
  const voidRoom = findProject("void");
  const [orders, sum, conversion, median] = findProject("caviar").stats;
  const [people, rooms, hours, connected] = voidNumbers(voidRoom);
  const [rank] = findProject("security").stats;
  return [
    {
      name: "caviar",
      project: "caviar",
      main: orders.value,
      caption: "orders",
      row: [
        [sum.value, "sum"],
        [conversion.value, "conversion"],
        [median.value, "median"],
      ],
    },
    {
      name: "void",
      project: "void",
      main: people,
      caption: "people",
      row: [
        [rooms, "rooms"],
        [hours, "hours"],
        [connected, "connected"],
      ],
      bar: connectionBarHtml(voidRoom),
    },
    { name: "security", project: "security", main: rank.value, caption: "rank" },
  ]
    .map(screenHtml)
    .join("");
}

const articlesHtml = () => `
  <div class="articles">
    ${textHtml("articles", "span", "articles-title mono")}
    <a class="article" href="${article.href}" target="_blank" rel="noopener">
      <span class="article-site mono">Habr</span>${textHtml("article1", "span", "article-title")}
      <span class="article-note mono">${numberHtml(article.views)} ${textHtml("views", "i")}</span>${arrow}
    </a>
    <div class="article soon">
      <span class="article-site mono">Habr</span>${textHtml("article2", "span", "article-title")}
      <span class="article-note mono"><i class="led"></i>${textHtml("soon", "i")}</span>
    </div>
  </div>`;

/* Headline on phones */

function linesOf(element) {
  const lines = [];
  const range = document.createRange();
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  let lineTop = null;
  while (walker.nextNode()) {
    const node = walker.currentNode;
    for (let i = 0; i < node.length; i++) {
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      // After a line break Safari also gives an empty box at the end of the line before
      const rect = [...range.getClientRects()].at(-1);
      if (!rect?.width) continue;
      if (lineTop === null || rect.top - lineTop > rect.height / 2) {
        lines.push({ text: "", isDim: !!node.parentElement.closest(".headline-dim") });
        lineTop = rect.top;
      }
      lines.at(-1).text += node.data[i].replace(/\s/, " ");
    }
  }
  return lines;
}

const loadHeadlineFonts = () =>
  Promise.all(
    ["a", "ж"].map((letter) => document.fonts.load('700 34px "Host Grotesk Head"', letter)),
  );

const headlineRuns = new WeakMap();

// On a phone the headline wraps on its own, and two languages may take a different number of lines.
// So the letters turn on a layer of ready lines above it, and the height slides to the new one
async function translateHeadline(headline) {
  headlineRuns.get(headline)?.abort();
  const run = new AbortController();
  headlineRuns.set(headline, run);

  const changeWords = () => {
    headline.lang = lang;
    headline.querySelectorAll("[data-t]").forEach((element) => {
      element.textContent = textOf(element.dataset.t);
    });
  };
  if (reducedMotion.matches) return changeWords();

  await Promise.race([loadHeadlineFonts(), new Promise((resolve) => setTimeout(resolve, 500))]);
  if (run.signal.aborted || !headline.isConnected) return;

  const oldHeight = headline.getBoundingClientRect().height;
  headline.getAnimations().forEach((animation) => animation.cancel());
  headline.querySelector(".turn")?.remove();
  headline.classList.remove("turning");
  changeWords();
  const newHeight = headline.getBoundingClientRect().height;

  const layer = document.createElement("span");
  layer.className = "turn";
  layer.setAttribute("aria-hidden", "true");
  linesOf(headline).forEach(({ text, isDim }, i) => {
    const line = document.createElement("span");
    line.className = isDim ? "dim" : "";
    layer.append(line);
    rollWords(line, text.trimEnd(), 380 + i * 30);
  });
  headline.append(layer);
  headline.classList.add("turning");
  if (oldHeight !== newHeight)
    headline.animate(
      { height: [`${oldHeight}px`, `${newHeight}px`] },
      { duration: 440, easing: PANEL_EASE },
    );

  setTimeout(() => {
    if (run.signal.aborted) return;
    layer.remove();
    headline.classList.remove("turning");
  }, 640);
}

/* Copying the email */

let copiedTimer = 0;

async function copyMail(event) {
  event.preventDefault();
  const key = event.currentTarget;
  const { copy: address } = key.dataset;
  const isCopied = await copyText(address);
  showMessage(isCopied ? "Email copied" : address);
  if (!isCopied) return;
  clearTimeout(copiedTimer);
  key.classList.remove("copied");
  void key.offsetWidth;
  key.classList.add("copied");
  copiedTimer = setTimeout(() => key.classList.remove("copied"), 1500);
}

/* View */

let translateTimer = 0;

export default {
  html() {
    return `
      <section class="overview" aria-label="${escapeHtml(say(sections[0].label))}">
        <div class="overview-page">
          <div class="overview-top">
            <div class="intro">
              <div class="intro-text">
                ${headlineHtml()}
                <p class="lead">${textHtml("lead1", "span", "line")} ${textHtml("lead2", "span", "line")}</p>
              </div>
              <div class="actions">${cvKeyHtml(linkOf("cv"))}${mailKeyHtml(linkOf("email"))}</div>
            </div>
            <div class="intro-tools">
              ${languageKeysHtml()}
              <button class="key xray-key" type="button" aria-pressed="false" data-t-label="devMode" aria-label="${textOf("devMode")}" title="${textOf("devMode")}">&lt;/&gt;</button>
            </div>
          </div>
          <div class="screens">${screensHtml()}</div>
          ${articlesHtml()}
        </div>
        <div class="xray-clip" aria-hidden="true"><div class="xray-code"></div><i class="xray-lens"></i></div>
        <p class="xray-banner mono" role="status">${textHtml("devModeOff")} <kbd>esc</kbd></p>
      </section>`;
  },

  mount(root, item, delay) {
    mountXray(root.querySelector(".overview"), delay);
    root.querySelector("[data-copy]").addEventListener("click", copyMail);
    // The headline needs the letters of the other language as soon as it is switched
    if (phone.matches) setTimeout(loadHeadlineFonts, 1200);
  },

  translate(root) {
    const overview = root.querySelector(".overview");
    const headline = overview.querySelector(".headline");
    overview.setAttribute("aria-label", say(sections[0].label));
    overview.querySelector(".lang-keys").setAttribute("aria-label", word("languageSwitch"));
    overview.querySelectorAll("[data-lang]").forEach((key) => {
      key.setAttribute("aria-pressed", key.dataset.lang === lang);
    });
    overview.querySelectorAll("[data-number]").forEach((element) => {
      element.textContent = formatNumber(element.dataset.number);
    });
    overview.querySelectorAll("[data-t-label]").forEach((element) => {
      element.setAttribute("aria-label", textOf(element.dataset.tLabel));
      element.title = textOf(element.dataset.tLabel);
    });

    overview.querySelector(".key.accent").href = say(linkOf("cv").href);

    overview.classList.add("flipping");
    if (phone.matches) translateHeadline(headline);
    else headline.lang = lang;
    const elements = [...overview.querySelectorAll("[data-t]")].filter(
      (element) => !phone.matches || !headline.contains(element),
    );
    elements.forEach((element, i) => {
      setTimeout(() => rollWords(element, textOf(element.dataset.t)), i * 12);
    });

    // A background tab holds the letters halfway, so the ready texts are set once more
    clearTimeout(translateTimer);
    translateTimer = setTimeout(() => {
      elements.forEach((element) => {
        stopRolling(element);
        element.textContent = textOf(element.dataset.t);
      });
      overview.classList.remove("flipping");
      refreshXray(overview);
    }, 900);
  },
};

/* Fresh numbers of Void */

addEventListener("void-stats", () => {
  const screen = document.querySelector("#stage > .stage-body .screen-void");
  if (!screen) return;
  const voidRoom = findProject("void");
  const numbers = voidNumbers(voidRoom).map((value) => value.replace("%", ""));
  screen.querySelectorAll("[data-number]").forEach((element, i) => {
    if (element.dataset.number === numbers[i]) return;
    element.dataset.number = numbers[i];
    rollDisplay(element, formatNumber(numbers[i]));
  });
  screen.querySelector(".screen-bar").innerHTML = connectionBarHtml(voidRoom);
  refreshXray(screen.closest(".overview"));
});
