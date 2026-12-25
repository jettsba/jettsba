import { findItem } from "./core/catalog.js";
import { createElement } from "./core/html.js";
import { lang, saveLanguage, word } from "./core/i18n.js";
import { phone, reducedMotion } from "./core/media.js";
import { currentRoute, hrefTo, syncAddress } from "./core/router.js";
import { scale } from "./core/scale.js";
import { pageTitle } from "./core/title.js";
import { translateDial } from "./components/dial.js";
import { showMessage } from "./components/lcd.js";
import { translateMenu } from "./components/menu.js";
import { contactsHtml, profileHtml } from "./components/profile.js";
import { flipLetters, settleLetters, turnTexts } from "./effects/flip-letters.js";
import { stopRolling } from "./effects/roll.js";
import { stageHtml, views } from "./render.js";

// Another language on the same screen. Nothing is drawn again: the live screen is walked side by side
// with a fresh one, and only words, pictures and names for screen readers are taken from it
const ATTRIBUTES = ["aria-label", "alt", "title", "href"];
const ANCHORS = "h2, h3, p, li, .gallery, .readout";

function copyAttributes(element, fresh) {
  for (const name of ATTRIBUTES) {
    const value = fresh.getAttribute(name);
    if (value !== null && value !== element.getAttribute(name)) element.setAttribute(name, value);
  }
}

const wantedPictures = new WeakMap();

// The new picture comes through the old one
async function changePicture(image, src) {
  const isWanted = () => wantedPictures.get(image) === src;
  wantedPictures.set(image, src);
  const cover = new Image();
  cover.src = src;
  await cover.decode().catch(() => {});
  if (!isWanted()) return;

  const { left, right, top, bottom } = image.getBoundingClientRect();
  const isVisible = right > 0 && left < innerWidth && bottom > 0 && top < innerHeight;
  if (isVisible && !reducedMotion.matches) {
    cover.className = image.className;
    cover.alt = "";
    cover.dataset.cover = "";
    Object.assign(cover.style, {
      position: "absolute",
      inset: "auto",
      left: `${image.offsetLeft}px`,
      top: `${image.offsetTop}px`,
      width: `${image.offsetWidth}px`,
      height: `${image.offsetHeight}px`,
    });
    image.after(cover);
    await cover.animate({ opacity: [0, 1] }, { duration: 320, easing: "ease-in-out" }).finished;
  }
  if (isWanted()) {
    image.src = src;
    await image.decode().catch(() => {});
  }
  cover.remove();
}

function meaningfulNodes(element) {
  return [...element.childNodes].filter((node) =>
    node.nodeType === Node.TEXT_NODE
      ? node.data.trim()
      : node.nodeType === Node.ELEMENT_NODE && !node.matches(".highlight, [data-cover]"),
  );
}

function freshNodesFor(element, fresh) {
  const nodes = meaningfulNodes(fresh);
  if (!element.matches(".gallery-strip")) return nodes;
  // The strip also holds a copy of its last slide before the first one and of the first after the last
  return [nodes.at(-1), ...nodes, nodes[0]].map((node) => node.cloneNode(true));
}

function addTextNodes(root, changed) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) changed.add(walker.currentNode);
}

function changeWords(element, fresh, changed) {
  copyAttributes(element, fresh);
  if (element.matches("img")) {
    const src = fresh.getAttribute("src");
    if (src !== element.getAttribute("src")) changePicture(element, src);
    return;
  }
  if (element.matches("svg")) return;

  const nodes = meaningfulNodes(element);
  const freshNodes = freshNodesFor(element, fresh);
  const isSameShape =
    nodes.length === freshNodes.length &&
    nodes.every((node, i) => node.nodeName === freshNodes[i].nodeName);
  if (!isSameShape) {
    element.replaceChildren(...fresh.childNodes);
    return addTextNodes(element, changed);
  }

  nodes.forEach((node, i) => {
    if (node.nodeType === Node.ELEMENT_NODE) return changeWords(node, freshNodes[i], changed);
    if (node.data === freshNodes[i].data) return;
    stopRolling(element);
    node.data = freshNodes[i].data;
    changed.add(node);
  });
}

// Texts above the screen get longer or shorter, but what is on the screen stays in its place
function keepPlace(change) {
  const stage = document.getElementById("stage");
  const scroller = phone.matches ? document.scrollingElement : stage;
  const edge = phone.matches ? 0 : stage.getBoundingClientRect().top;
  const anchor =
    scroller.scrollTop > 0 &&
    [...stage.querySelectorAll(ANCHORS)].find(
      (element) => element.getBoundingClientRect().bottom > edge + 60,
    );
  const top = anchor && anchor.getBoundingClientRect().top;

  scroller.style.overflowAnchor = "none";
  change();
  if (anchor && anchor.isConnected)
    scroller.scrollTop += (anchor.getBoundingClientRect().top - top) / scale;
  setTimeout(() => (scroller.style.overflowAnchor = ""), 100);
}

const isInSight = (node) => {
  const { top, bottom } = node.parentElement.getBoundingClientRect();
  return bottom >= 0 && top <= innerHeight;
};

function translateScreen(route, item) {
  const pairs = [[document.querySelector("#stage > .stage-body"), stageHtml(route, item)]];
  if (item)
    pairs.push([
      document.querySelector("#inspector > *"),
      views[route.section].inspectorHtml(item),
    ]);

  const changes = pairs.map(([element, html]) => ({ element, html, changed: new Set() }));
  changes.forEach(({ element }) => settleLetters(element));
  keepPlace(() => {
    changes.forEach(({ element, html, changed }) =>
      changeWords(element, createElement(html), changed),
    );
  });
  changes.forEach(({ element, changed }) => turnTexts(element, [...changed].filter(isInSight)));
}

export function nameAreas() {
  const areas = {
    profile: "profile",
    contacts: "contacts",
    menu: "sections",
    dial: "sections",
    inspector: "details",
  };
  for (const [id, key] of Object.entries(areas))
    document.getElementById(id).setAttribute("aria-label", word(key));
}

function translateFrame() {
  document.querySelector(".profile-body").innerHTML = profileHtml();
  document.getElementById("contacts").innerHTML = contactsHtml();
  translateMenu();
  translateDial();
  nameAreas();
  document.querySelectorAll("a[data-go]").forEach((link) => (link.href = hrefTo(link.dataset.go)));
  for (const selector of [".profile-body", "#menu", "#contacts"])
    flipLetters(document.querySelector(selector), { share: 0.4, span: 200 });
}

function setLanguage(next) {
  if (next === lang) return;
  saveLanguage(next);
  syncAddress();
  translateFrame();

  const route = currentRoute();
  const item = findItem(route);
  const view = views[route.section];
  document.title = pageTitle(route.section, item);
  if (view.translate) view.translate(document.querySelector("#stage > .stage-body"));
  else translateScreen(route, item);
  showMessage(lang === "en" ? "English" : "Russian");
}

export function startLanguageKeys() {
  document.addEventListener("click", ({ target }) => {
    const key = target.closest("[data-lang]");
    if (key) setLanguage(key.dataset.lang);
    if (target.closest("[data-lang-toggle]")) setLanguage(lang === "en" ? "ru" : "en");
  });
}
