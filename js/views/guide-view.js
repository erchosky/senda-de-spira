import { el, heading } from "../utils/dom.js";

export async function render(ctx) {
  const task = ctx.selectors.nextTask();
  if (!task)
    return el("section", { class: "workspace" }, [
      heading("GUÍAME", "Todos los objetivos disponibles están cerrados"),
      el("button", {
        class: "primary",
        "data-action": "navigate",
        "data-route": "museum",
        text: "Abrir certificación final",
      }),
    ]);
  const state = ctx.selectors.taskState(task);
  return el("section", { class: "workspace" }, [
    heading("GUÍAME PASO A PASO", "Haz esto ahora", `${task.zone} · capítulo ${task.chapter}`),
    el("article", { class: "card gold hero-card", dataset: { taskId: task.id } }, [
      el("p", { class: "eyebrow", text: task.warning || task.category }),
      el("h2", { text: task.title }),
      el("p", { class: "lede", text: task.description }),
      el("div", { class: "grid two" }, [
        focus("Por qué conviene ahora", task.whyNow),
        focus(
          "Qué puede perderse",
          task.warning
            ? `${task.warning}. ${task.missConsequence || "Revisa el punto de retorno."}`
            : "Nada permanente; puede posponerse con registro.",
        ),
        focus("Qué recoger o verificar", task.locationCue || task.description),
        focus("Cuándo avanzar", task.advanceWhen),
      ]),
      el("div", { class: "header-controls" }, [
        el("button", {
          class: "primary",
          "data-action": "task-toggle",
          disabled: ["blocked", "unavailable"].includes(state),
          text: state === "done" ? "Desmarcar completado" : "Marcar completado",
        }),
        el("button", { "data-action": "task-postpone", text: "Posponer con seguridad" }),
        el("button", { "data-action": "navigate", "data-route": "route", text: "Abrir contexto completo" }),
      ]),
    ]),
  ]);
}
function focus(title, body) {
  return el("section", { class: "card" }, [el("p", { class: "eyebrow", text: title }), el("p", { text: body })]);
}
