import { monthName, nowWord } from "./i18n.js";
import { twoDigits } from "./html.js";

// Dates in the data are "2025-11", an open period has no end
const today = new Date();
export const THIS_MONTH = `${today.getFullYear()}-${twoDigits(today.getMonth() + 1)}`;

export const yearOf = (month) => month.slice(0, 4);
const nameOf = (month) => monthName(+month.slice(5, 7) - 1);
const fullName = (month) => `${nameOf(month)} ${yearOf(month)}`;

export function monthsOf({ from, to }) {
  const [startYear, startMonth] = from.split("-");
  const [endYear, endMonth] = (to ?? THIS_MONTH).split("-");
  return (endYear - startYear) * 12 + (endMonth - startMonth) + 1;
}

export const isGoingOn = ({ from, to }, month) => from <= month && month <= (to ?? THIS_MONTH);

// 2026 or 2025 → 2026
export function yearsText({ from, to }) {
  const start = yearOf(from);
  const end = yearOf(to ?? THIS_MONTH);
  return start === end ? start : `${start} → ${end}`;
}

// The year is written only when the period crosses its border
export function shortPeriod({ from, to }) {
  if (from === to) return nameOf(from);
  const format = yearOf(from) === yearOf(to ?? THIS_MONTH) ? nameOf : fullName;
  return `${format(from)} → ${to ? format(to) : nowWord()}`;
}

export function fullPeriod({ from, to }) {
  if (from === to) return fullName(from);
  return `${fullName(from)} → ${to ? fullName(to) : nowWord()}`;
}

// 22 DEC 2026
export function dayText(value) {
  const date = new Date(value);
  return `${date.getDate()} ${monthName(date.getMonth()).toUpperCase()} ${date.getFullYear()}`;
}
