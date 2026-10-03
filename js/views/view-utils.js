import { el, fragment } from "../utils/dom.js";
import { taskCard } from "../components/task-card.js";

export function renderTaskList(tasks, selectors) {
  if (!tasks.length) return el("div", { class: "empty-state", text: "No hay tareas que coincidan con esta vista." });
  return el(
    "div",
    { class: "task-list" },
    fragment(tasks.map((task) => taskCard(task, selectors.taskState(task), selectors.isFavorite(task)))),
  );
}

export function categoryTasks(definition, content) {
  const ids = new Set(definition.taskIds || []);
  return content.tasks.filter(
    (task) => task.countsForCompletion && ((definition.categories || []).includes(task.category) || ids.has(task.id)),
  );
}

export function metric(label, value) {
  return el("article", { class: "metric" }, [el("span", { text: label }), el("strong", { text: value })]);
}

export function roadmap(labels) {
  return el(
    "div",
    { class: "roadmap" },
    labels.map((label, index) => el("span", {}, [el("b", { text: index + 1 }), label])),
  );
}

export function catalogCard(title, eyebrow, children = []) {
  return el("article", { class: "catalog-card" }, [
    eyebrow ? el("p", { class: "eyebrow", text: eyebrow }) : null,
    el("h3", { text: title }),
    children,
  ]);
}
