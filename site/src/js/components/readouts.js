import { escapeHtml } from "../core/html.js";
import { formatNumber, say } from "../core/i18n.js";

export const statText = ({ value, unit }) => (unit ? `${value} ${say(unit)}` : value);

const readoutHtml = (stat) => {
  const value = statText(stat);
  return `
    <div class="readout">
      <b data-number="${escapeHtml(value)}">${escapeHtml(formatNumber(value))}</b>
      <span class="mono">${escapeHtml(say(stat.label))}</span>
    </div>`;
};

export const readoutsHtml = (stats) =>
  stats.length ? `<div class="readouts">${stats.map(readoutHtml).join("")}</div>` : "";
