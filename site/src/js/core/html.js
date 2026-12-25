const ENTITIES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

export const escapeHtml = (text) => String(text ?? "").replace(/[&<>"]/g, (char) => ENTITIES[char]);

export const twoDigits = (number) => String(number).padStart(2, "0");

export function createElement(html) {
  const template = document.createElement("template");
  template.innerHTML = html;
  return template.content.firstElementChild;
}

export const whenIdle = (task) =>
  window.requestIdleCallback ? requestIdleCallback(task, { timeout: 400 }) : setTimeout(task, 1);
