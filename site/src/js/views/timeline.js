import timeline from "../data/timeline.js";
import { findProject } from "../core/catalog.js";
import { fullPeriod, isGoingOn, monthsOf, shortPeriod, THIS_MONTH, yearOf } from "../core/dates.js";
import { escapeHtml, twoDigits } from "../core/html.js";
import { duration, say, word } from "../core/i18n.js";
import { reducedMotion } from "../core/media.js";
import { linkTo } from "../core/router.js";
import { backBarHtml } from "../components/back-bar.js";
import * as inspector from "../components/inspector.js";
import { readoutsHtml } from "../components/readouts.js";
import { moveHighlight } from "../effects/highlight.js";

const FIRST_YEAR = 2025;
const LIGHT_STEP = 17;

const lastYear = Math.max(...timeline.map(({ to }) => +yearOf(to ?? THIS_MONTH)));
const years = Array.from({ length: lastYear - FIRST_YEAR + 1 }, (_, i) => String(FIRST_YEAR + i));
const months = years.flatMap((year) =>
  Array.from({ length: 12 }, (_, i) => `${year}-${twoDigits(i + 1)}`),
);

// A column only for a year in which something started, older things go to the first one
const columns = years.filter((year) => timeline.some(({ from }) => yearOf(from) === year));
const columnOf = ({ from }) => (yearOf(from) < columns[0] ? columns[0] : yearOf(from));

// What goes on now is at the top, then by the end, then by the start
const byDate = (a, b) =>
  (b.to ?? "9999").localeCompare(a.to ?? "9999") || b.from.localeCompare(a.from);

// Every month is a dot, the more goes on in it, the larger it is
function dotHtml(month) {
  const load = timeline.filter((item) => isGoingOn(item, month)).length;
  const className = month === THIS_MONTH ? "now" : month > THIS_MONTH ? "later" : "";
  return `<i class="${className}" style="--load: ${load}"></i>`;
}

const entryHtml = (item) => `
  <a class="entry ${item.track}" ${linkTo(`timeline/${item.id}`)}>
    <span class="mono">
      <i class="swatch"></i>${shortPeriod(item)}
      ${item.track === "work" ? `<span class="duration">${duration(monthsOf(item))}</span>` : ""}
    </span>
    <b>${escapeHtml(say(item.title))}</b>
    <span class="muted">${escapeHtml(say(item.place))}</span>
    <span class="about">${escapeHtml(say(item.about))}</span>
  </a>`;

const columnHtml = (year) => `
  <section class="year ${year === columns.at(-1) ? "current" : ""}">
    <h3>${year}</h3>
    ${timeline
      .filter((item) => columnOf(item) === year)
      .sort(byDate)
      .map(entryHtml)
      .join("")}
  </section>`;

// The lit part of the ribbon: the first and the last month of the open entry.
// Its ends walk to a new place month by month, and can turn around halfway
let lit = null;
let timer = 0;

function rangeOf(item) {
  if (!item) return null;
  const isLit = (month) => isGoingOn(item, month);
  return { start: months.findIndex(isLit), end: months.findLastIndex(isLit) };
}

function middleOf({ start, end }) {
  const middle = Math.round((start + end) / 2);
  return { start: middle, end: middle };
}

function paintRibbon() {
  document.querySelectorAll(".ribbon-dots i").forEach((dot, i) => {
    dot.classList.toggle("on", !!lit && i >= lit.start && i <= lit.end);
  });
}

function moveLight(item, { instant = false } = {}) {
  clearInterval(timer);
  const target = rangeOf(item);
  if (instant || reducedMotion.matches) {
    lit = target;
    return paintRibbon();
  }
  if (!lit && !target) return;
  lit ??= middleOf(target);
  const goal = target ?? middleOf(lit);

  timer = setInterval(() => {
    lit.start += Math.sign(goal.start - lit.start);
    lit.end += Math.sign(goal.end - lit.end);
    if (lit.start === goal.start && lit.end === goal.end) {
      clearInterval(timer);
      if (!target) lit = null;
    }
    paintRibbon();
  }, LIGHT_STEP);
}

function selectEntry(item, options) {
  document.querySelectorAll(".entry").forEach((entry) => {
    entry.classList.toggle("selected", entry.dataset.go === `timeline/${item?.id}`);
  });
  moveHighlight(
    document.querySelector("#stage > .stage-body"),
    document.querySelector(".entry.selected"),
    options,
  );
}

function dutiesHtml({ to, duties }) {
  if (!duties) return "";
  return `
    ${inspector.labelHtml(word(to ? "whatIDid" : "whatIDo"))}
    <ul class="duties">${say(duties)
      .map(([name, text]) => `<li><b>${escapeHtml(name)}</b>${escapeHtml(text)}</li>`)
      .join("")}</ul>`;
}

export default {
  html: () => `
    ${backBarHtml("timeline")}
    <div class="ribbon" style="--months: ${months.length}; --years: ${years.length}">
      <div class="ribbon-dots" aria-hidden="true">${months.map(dotHtml).join("")}</div>
      <div class="ribbon-foot mono">${years.map((year) => `<span>${year}</span>`).join("")}</div>
    </div>
    <div class="years" style="--years: ${columns.length}">${columns.map(columnHtml).join("")}</div>`,

  inspectorHtml(item) {
    const stats = [{ value: duration(monthsOf(item)), label: fullPeriod(item) }, item.fact];
    return `
      <div class="panel inspector-card boot">
        <h3>${escapeHtml(say(item.title))}</h3>
        <p class="muted">${escapeHtml(say(item.place))}</p>
        ${item.track === "work" ? readoutsHtml(stats.filter(Boolean)) : ""}
        ${inspector.factsHtml(say(item.rows))}
        ${dutiesHtml(item)}
        ${item.stack ? inspector.toolChipsHtml(item, word("workedWith")) : ""}
        ${item.project ? inspector.nextHtml(word("relatedProject"), findProject(item.project)) : ""}
        <div class="inspector-foot">
          <a class="key" ${linkTo("timeline")}>${word("close")} <kbd>Esc</kbd></a>
          ${inspector.pagerHtml("timeline", item)}
        </div>
      </div>`;
  },

  mount(root, item) {
    selectEntry(item, { instant: true });
    moveLight(item, { instant: true });
  },

  // The columns get another width when the panel opens or closes, the highlight doesn't ride then
  select(item, wasOpen) {
    selectEntry(item, { instant: !wasOpen || !item });
    moveLight(item);
  },
};
