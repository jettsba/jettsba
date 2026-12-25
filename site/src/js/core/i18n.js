import { readSaved, save } from "./storage.js";
import { KINDS, MONTHS, NOW, WORDS } from "../data/interface.js";

const STORAGE_KEY = "jb:locale";
const isEnglishPage = /^\/en(\/|$)/.test(location.pathname);

// Russian lives at the plain address, English under /en/
export let lang = isEnglishPage || readSaved(STORAGE_KEY) === "en" ? "en" : "ru";
document.documentElement.lang = lang;

export function saveLanguage(next) {
  lang = next;
  save(STORAGE_KEY, next);
  document.documentElement.lang = next;
}

const isTranslated = (value) => value !== null && typeof value === "object";

// A text is a plain string or { en, ru }
export const say = (value) => (isTranslated(value) ? value[lang] : value);
export const inEnglish = (value) => (isTranslated(value) ? value.en : value);

export const word = (key) => WORDS[key][lang];
export const kindName = (project) => KINDS[project.kind][lang];
export const monthName = (index) => MONTHS[lang][index];
export const nowWord = () => NOW[lang];

// 1 год, 2 года, 5 лет
function plural(number, [one, few, many]) {
  const lastDigit = number % 10;
  const lastTwo = number % 100;
  if (lastDigit === 1 && lastTwo !== 11) return one;
  return lastDigit >= 2 && lastDigit <= 4 && (lastTwo < 12 || lastTwo > 14) ? few : many;
}

// 14 months: "1 yr 2 mo", the full form is "1 year 2 months"
export function duration(months, { full = false } = {}) {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const names = {
    en: full ? [years > 1 ? "years" : "year", rest > 1 ? "months" : "month"] : ["yr", "mo"],
    ru: [
      plural(years, ["год", "года", "лет"]),
      full ? plural(rest, ["месяц", "месяца", "месяцев"]) : "мес",
    ],
  }[lang];
  return [years && `${years} ${names[0]}`, rest && `${rest} ${names[1]}`].filter(Boolean).join(" ");
}

// 2,134 turns into 2 134, and 9.6K into 9,6K in Russian
export function formatNumber(value) {
  const text = String(value).replace(/(\d),(\d{3})/g, "$1\u00a0$2");
  return lang === "ru" ? text.replace(/(\d)\.(\d)/g, "$1,$2") : text;
}

export function starsText(count) {
  const name = {
    en: count === 1 ? "star" : "stars",
    ru: plural(count, ["звезда", "звезды", "звезд"]),
  };
  return `${formatNumber(count)} ${name[lang]}`;
}
