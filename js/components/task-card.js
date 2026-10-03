import { STATE_LABELS, TASK_STATES } from "../config.js";
import { el, externalLink } from "../utils/dom.js";
import { locationText } from "../utils/formatting.js";
import { missableDetails, warningTag } from "./warning-banner.js";

export function taskCard(task, state, favorite = false, expanded = false) {
  const disabled = ["blocked", "unavailable"].includes(state);
  const detailsId = `task-details-${task.id}`;
  return el("article", { class: `task-card ${state}`, dataset: { taskId: task.id } }, [
    el("button", {
      class: "task-toggle",
      type: "button",
      disabled,
      "data-action": "task-toggle",
      "aria-label": `${state === "done" ? "Desmarcar" : "Completar"} ${task.title}`,
      "aria-pressed": state === "done" ? "true" : "false",
      text: state === "done" ? "✓" : "",
    }),
    el("div", { class: "task-copy" }, [
      el("div", { class: "task-meta" }, [
        el("span", { class: `tag ${state}`, text: STATE_LABELS[state] }),
        el("span", { text: task.category }),
        el("span", { text: locationText(task) }),
        warningTag(task),
      ]),
      el("h3", { text: task.title }),
      el("p", { text: task.description }),
      el("button", {
        class: "text-button",
        type: "button",
        "data-action": "task-details",
        "aria-expanded": expanded ? "true" : "false",
        "aria-controls": detailsId,
        text: expanded ? "Cerrar ficha" : "Abrir ficha de decisión",
      }),
    ]),
    el("div", { class: "task-actions" }, [
      el("button", {
        class: "favorite-toggle",
        type: "button",
        "data-action": "favorite",
        "data-task-id": task.id,
        "aria-label": `${favorite ? "Quitar de" : "Añadir a"} favoritos: ${task.title}`,
        "aria-pressed": favorite ? "true" : "false",
        text: favorite ? "★" : "☆",
      }),
      el(
        "select",
        { "data-action": "task-state", "aria-label": `Estado de ${task.title}` },
        TASK_STATES.map((value) => el("option", { value, selected: value === state, text: STATE_LABELS[value] })),
      ),
    ]),
    el("section", { id: detailsId, class: "task-details", hidden: !expanded }, [
      el("dl", {}, [
        el("dt", { text: "Por qué ahora" }),
        el("dd", { text: task.whyNow }),
        el("dt", { text: "Cuándo avanzar" }),
        el("dd", { text: task.advanceWhen }),
        el("dt", { text: "Dependencias" }),
        el("dd", { text: task.dependencies.length ? task.dependencies.join(" · ") : "Ninguna" }),
        ...(missableDetails(task) || []),
        el("dt", { text: "Fuentes exactas" }),
        el(
          "dd",
          {},
          task.sources?.length
            ? task.sources.map((url, index) => externalLink(String(index + 1), url))
            : "Sin enlace adicional",
        ),
      ]),
    ]),
  ]);
}

export function patchTaskCard(card, state) {
  for (const value of TASK_STATES) card.classList.toggle(value, value === state);
  const toggle = card.querySelector('[data-action="task-toggle"]');
  const select = card.querySelector('[data-action="task-state"]');
  const badge = card.querySelector(".task-meta .tag");
  if (toggle) {
    toggle.textContent = state === "done" ? "✓" : "";
    toggle.disabled = ["blocked", "unavailable"].includes(state);
    toggle.setAttribute("aria-pressed", state === "done" ? "true" : "false");
  }
  if (select) select.value = state;
  if (badge) {
    badge.className = `tag ${state}`;
    badge.textContent = STATE_LABELS[state];
  }
}
