import { escapeHtml } from "../core/html.js";
import { formatNumber } from "../core/i18n.js";
import { rectOf } from "../core/scale.js";

// What is seen through the hole. In front is the markup: every tag lies where its element is,
// it is read from the live page. Behind it is the real overview.css with the numbers of its lines

// The width of a letter of the code font, as a share of its size
const LETTER = 0.602;
const CSS_LINE = 15;
const CSS_PADDING = 6;
const TAG_ATTRIBUTES = ["class", "data-copy", "href", "data-lang", "data-go", "data-t"];

/* Styles at the back */

let cssLines = null;

async function loadCss() {
  try {
    const response = await fetch(document.querySelector('link[href$="overview.css"]').href);
    return response.ok ? (await response.text()).split("\n") : [];
  } catch {
    return [];
  }
}

function isColor(value) {
  const name = value.match(/^var\((.+)\)$/)?.[1];
  const rootStyle = getComputedStyle(document.documentElement);
  return CSS.supports("color", name ? rootStyle.getPropertyValue(name).trim() : value);
}

const withSwatches = (html) =>
  html.replace(/#[0-9a-f]{3,8}\b|rgb\([^()]*\)|var\(--[\w-]+\)/gi, (value) =>
    isColor(value) ? `<q style="background: ${value}"></q>${value}` : value,
  );

function cssLineHtml(line, number) {
  const indent = line.search(/\S|$/);
  const code = withSwatches(escapeHtml(line.trim()));
  const colored = line.trim().startsWith("/*")
    ? `<s>${code}</s>`
    : code.replace(/^([^{]+)(\{)/, "<i>$1</i>$2");
  return `<p style="--indent: ${indent}ch"><b>${number}</b>${colored || " "}</p>`;
}

/* Tags in front */

const tagName = (element) => element.tagName.toLowerCase();
const closingTag = (element) => `&lt;/<em>${tagName(element)}</em>&gt;`;
const closingLength = (element) => tagName(element).length + 3;

// If there is little room, attributes drop off from the end, but the tag itself is never cut
function openingTag(element, maxLength = Infinity) {
  const name = tagName(element);
  const present = TAG_ATTRIBUTES.filter((attribute) => element.hasAttribute(attribute));
  const variants = [
    ...present.map((_, i) => present.slice(0, present.length - i)),
    ...present.map((attribute) => [attribute]),
    [],
  ].map((names) => names.map((attribute) => [attribute, element.getAttribute(attribute)]));

  const lengthOf = (pairs) =>
    name.length + 2 + pairs.reduce((sum, [key, value]) => sum + key.length + value.length + 4, 0);
  const pairs = variants.find((variant) => lengthOf(variant) <= maxLength) ?? [];
  const attributes = pairs.map(([key, value]) => ` ${key}=<u>"${escapeHtml(value)}"</u>`).join("");
  return { length: lengthOf(pairs), html: `&lt;<em>${name}</em>${attributes}&gt;` };
}

// A number may still be rolling, so it is taken from its attribute
const numberOf = ({ dataset, textContent }) =>
  dataset.number ? formatNumber(dataset.number) : textContent;

const textOf = (element) =>
  [...element.childNodes]
    .map((node) => {
      if (node.nodeType === Node.TEXT_NODE) return node.data;
      return node.matches("svg") ? "" : numberOf(node);
    })
    .join("")
    .trim()
    .replace(/\s+/g, " ");

export async function renderCode(overview) {
  cssLines ??= await loadCss();
  if (!overview.isConnected) return;

  const page = overview.querySelector(".overview-page");
  const find = (selector) => page.querySelector(selector);
  const origin = rectOf(overview);
  const clip = rectOf(overview.querySelector(".xray-clip"));
  const padX = origin.left - clip.left;
  const padY = origin.top - clip.top;

  const boxOf = (element) => {
    const { left, top, width, height } = rectOf(element);
    return { x: left - origin.left, y: top - origin.top, width, height };
  };

  const zones = [];
  const styles = [];
  const plates = [];
  const tags = [];

  // A piece of the stylesheet that starts with the rule of this very place
  function addCss({ x, y, width, height }, selector) {
    zones.push({ x, y, width, height });
    const start = Math.max(
      0,
      cssLines.findIndex((line) => line.startsWith(`${selector} {`)),
    );
    const columns = Math.max(1, Math.round(width / 330));
    const lines = cssLines.slice(start, start + Math.ceil(height / CSS_LINE) * columns);
    const html = lines.map((line, i) => cssLineHtml(line, start + i + 1)).join("");
    styles.push(
      `<div class="xray-css" style="left: ${x}px; top: ${y}px; width: ${width}px; height: ${height}px; columns: ${columns}">${html}</div>`,
    );
  }

  // A plate under a tag hides whole lines of CSS, not halves of them
  function addPlate({ x, y, width, height }) {
    const middle = y + height / 2;
    const zone = zones.find(
      (area) =>
        x >= area.x && x < area.x + area.width && middle >= area.y && middle < area.y + area.height,
    );
    if (!zone) return;
    const firstLine = zone.y + CSS_PADDING;
    const snap = (value, round) => firstLine + round((value - firstLine) / CSS_LINE) * CSS_LINE;
    const top = Math.max(snap(y + 3, Math.floor), zone.y + 1);
    const bottom = Math.min(snap(y + height - 3, Math.ceil), zone.y + zone.height - 1);
    const left = x < 10 ? -padX : x;
    // A gap of a few letters at the right edge is closed too
    const edge = zone.x + zone.width - 1;
    const right = edge - x - width < 80 ? edge : x + width;
    plates.push(
      `<i class="xray-plate" style="left: ${left}px; top: ${top}px; width: ${right - left}px; height: ${bottom - top}px"></i>`,
    );
  }

  function addLine({ x, y, height, size, html, className = "" }) {
    const lineHeight = Math.min(height, Math.round(size * 1.5));
    const top = y + (height - lineHeight) / 2;
    if (!className) {
      const { length } = html.replace(/<[^>]*>/g, "").replace(/&\w+;/g, "_");
      addPlate({ x: x - 6, y: top, width: length * size * LETTER + 14, height: lineHeight });
    }
    tags.push(
      `<pre class="${className}" style="left: ${x - 4}px; top: ${top}px; font-size: ${size}px; line-height: ${lineHeight}px">${html}</pre>`,
    );
  }

  const addFrame = ({ x, y, width, height }, className = "") =>
    tags.push(
      `<i class="xray-box ${className}" style="left: ${x}px; top: ${y}px; width: ${width}px; height: ${height}px"></i>`,
    );

  // The whole element in one line, the size of the letters is the one that fits into the room
  function addElement(element, room, maxSize = 12, box = boxOf(element)) {
    if (!box.width || !box.height) return;
    const text = textOf(element);
    const icon = element.querySelector("svg") ? "<s>&lt;svg/&gt;</s>" : "";
    const restLength = text.length + closingLength(element) + (icon ? 6 : 0);
    const tag = openingTag(element, Math.floor((room - 8) / (10 * LETTER)) - restLength);
    addLine({
      x: box.x,
      y: box.y,
      height: Math.max(box.height, 16),
      size: Math.min(maxSize, (room - 8) / ((tag.length + restLength) * LETTER)),
      html: `${tag.html}<b>${escapeHtml(text)}</b>${icon}${closingTag(element)}`,
    });
  }

  const caviar = boxOf(find(".screen-caviar"));
  const voidRoom = boxOf(find(".screen-void"));
  const security = boxOf(find(".screen-security"));
  const languageKeys = boxOf(find(".lang-keys"));
  const screensBottom = Math.max(caviar.y + caviar.height, security.y + security.height) + 6;

  function addStyles() {
    const top = { x: -padX, y: -padY, width: clip.width, height: caviar.y + padY - 6 };
    const bottom = {
      x: -padX,
      y: screensBottom,
      width: clip.width,
      height: clip.height - padY - screensBottom,
    };
    addCss(top, ".headline");
    addCss(caviar, ".screen-caviar");
    addCss(voidRoom, ".screen-row");
    addCss(security, ".screen-main");
    addCss(bottom, ".articles");
  }

  // All lines of the headline share one size. In a narrow panel the tags lose their classes,
  // otherwise the words come out too small
  function addHeadline() {
    const isNarrow = origin.width < 620;
    const flat = (text) => `<b>${escapeHtml(text.replace(/\n/g, " "))}</b>`;
    const lines = [find(".headline-main"), ...page.querySelectorAll(".headline .line")].map(
      (element) => {
        const tag = openingTag(element, isNarrow ? 6 : 19);
        const word = element.querySelector(".cutout");
        const wordTag = word && openingTag(word, isNarrow ? 6 : 21);
        const words = word
          ? flat(word.previousSibling.textContent) +
            `${wordTag.html}<b>${escapeHtml(word.textContent)}</b>${closingTag(word)}` +
            flat(word.nextSibling.textContent)
          : flat(element.textContent);
        return {
          box: boxOf(element),
          html: tag.html + words + closingTag(element),
          length:
            tag.length +
            element.textContent.length +
            closingLength(element) +
            (word ? wordTag.length + closingLength(word) : 0),
        };
      },
    );

    const [first] = lines;
    const longest = Math.max(...lines.map(({ length }) => length));
    const isBesideKeys = first.box.y < languageKeys.y + languageKeys.height;
    const size = Math.min(
      25,
      (origin.width - 8) / (longest * LETTER),
      isBesideKeys ? (languageKeys.x - 16) / (first.length * LETTER) : Infinity,
    );
    lines.forEach(({ box, html }) => addLine({ ...box, size, html }));
    page
      .querySelectorAll(".lead .line")
      .forEach((element) => addElement(element, origin.width, isNarrow ? 12 : 13));

    // The tag of the whole screen, the position of the hole in it is live
    if (first.box.y > 18 && languageKeys.x > 430)
      addLine({
        x: 0,
        y: 0,
        height: 16,
        size: 11,
        html: `&lt;<em>section</em> class=<u>"overview"</u> style=<u>"--mx: <b data-live="--mx"></b>; --my: <b data-live="--my"></b>"</u>&gt;`,
      });
  }

  function addKeys() {
    page.querySelectorAll(".actions .key, .intro-tools .key").forEach((key) => {
      const box = boxOf(key);
      const { x, y, width, height } = box;
      addPlate(box);
      addFrame(box, "solid");
      const label = key.querySelector("span");
      const text = (label?.firstElementChild ?? label ?? key).textContent.trim();
      const line = { size: 10, height: 17, className: "in" };
      if (width > 90) {
        const tag = openingTag(key, Math.floor((width - 16) / (10 * LETTER)));
        addLine({ ...line, x: x + 8, y: y + 4, html: tag.html });
        const html = `<b>${escapeHtml(text)}</b>${closingTag(key)}`;
        addLine({ ...line, x: x + 8, y: y + 20, html });
      } else {
        const left = x + (width - text.length * 11 * LETTER) / 2;
        addLine({ ...line, x: left, y, height, size: 11, html: `<b>${escapeHtml(text)}</b>` });
      }
    });
  }

  function addScreen(screen, box) {
    addFrame(box);
    const title = screen.querySelector(".screen-title");
    const inner = boxOf(title);
    const right = inner.x + inner.width;
    addLine({
      x: inner.x,
      y: box.y - 8,
      height: 16,
      size: 11,
      html: openingTag(screen, Math.floor(inner.width / (11 * LETTER))).html,
      className: "in tab",
    });

    const row = screen.querySelector(".screen-row");
    if (row) {
      const first = boxOf(row.firstElementChild);
      const last = boxOf(row.lastElementChild);
      const height = last.y + last.height - first.y;
      addPlate({ x: inner.x - 6, y: first.y, width: inner.width + 12, height });
    }
    addElement(title, inner.width, 11);

    // The caption stands next to a normal number and under a huge one
    const number = screen.querySelector(".screen-main b");
    const caption = screen.querySelector(".screen-main .mono");
    const numberBox = boxOf(number);
    const captionBox = boxOf(caption);
    if (numberBox.height > 80)
      addElement(number, inner.width, 24, { ...numberBox, height: numberBox.height - 24 });
    else addElement(number, captionBox.x - numberBox.x - 6, 24);
    addElement(caption, right - captionBox.x, 11);

    row?.querySelectorAll(":scope > span").forEach((cell) => {
      [...cell.children].forEach((element) => addElement(element, boxOf(cell).width + 8));
    });
    const bar = screen.querySelector(".screen-bar");
    if (bar) addBar(bar);
  }

  function addBar(bar) {
    const { x, y, width } = boxOf(bar);
    const maxLength = Math.floor(width / (10 * LETTER));
    const tag = openingTag(bar);
    let { length, html } = tag;
    for (const stripe of bar.children) {
      length += stripe.outerHTML.length;
      if (length > maxLength) break;
      html += openingTag(stripe).html + closingTag(stripe);
    }
    addLine({ x, y: y - 5, height: 16, size: 10, html });
  }

  function addArticle(article) {
    const { x, y, width, height } = boxOf(article);
    if (!height) return;
    const maxLength = Math.floor((width - 8) / (11 * LETTER));
    let { length, html } = openingTag(article, 60);
    for (const cell of article.querySelectorAll(":scope > span")) {
      const tag = openingTag(cell, 30);
      const number = cell.querySelector("[data-number]");
      const text = number
        ? `${numberOf(number)} ${cell.lastElementChild.textContent}`
        : cell.textContent.trim();
      length += tag.length + text.length + closingLength(cell);
      if (length > maxLength) break;
      html += `${tag.html}<b>${escapeHtml(text)}</b>${closingTag(cell)}`;
    }
    addLine({ x, y, height, size: 11, html });
  }

  addStyles();
  addHeadline();
  addKeys();
  addScreen(find(".screen-caviar"), caviar);
  addScreen(find(".screen-void"), voidRoom);
  addScreen(find(".screen-security"), security);
  addElement(find(".articles-title"), origin.width, 11);
  page.querySelectorAll(".article").forEach(addArticle);

  const layers = [...styles, ...plates, ...tags].join("");
  overview.querySelector(".xray-code").innerHTML =
    `<div class="xray-sheet" style="left: ${padX}px; top: ${padY}px">${layers}</div>`;
  showLensPosition(overview);
}

export function showLensPosition(overview) {
  overview.querySelectorAll("[data-live]").forEach((element) => {
    const position = parseFloat(overview.style.getPropertyValue(element.dataset.live)) || 0;
    element.textContent = `${Math.round(position)}px`;
  });
}
