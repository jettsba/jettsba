import projects from "../data/projects.js";
import timeline from "../data/timeline.js";
import { tools } from "../data/stack.js";

export const collections = { work: projects, timeline, stack: tools };

export const findProject = (id) => projects.find((project) => project.id === id);

export const findItem = ({ section, id }) =>
  collections[section]?.find((item) => item.id === id) ?? null;

// The list has no ends: after the last one goes the first
export const neighbour = (list, item, step) =>
  list[(list.indexOf(item) + step + list.length) % list.length];

export const findTool = (name) => tools.find((tool) => tool.name === name);
export const toolsOfLayer = (layerId) => tools.filter((tool) => tool.layer === layerId);
export const projectsWithTool = (tool) =>
  projects.filter((project) => project.stack.includes(tool.name));
