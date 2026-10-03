import { el } from "../utils/dom.js";

export function warningTag(task) {
  return task.warning ? el("span", { class: "tag warning", text: task.warning }) : null;
}

export function missableDetails(task) {
  if (!task.warning && task.missableStatus === "none") return null;
  const entries = [
    ["Primera oportunidad", task.earliest || `Capítulo ${task.chapter}`],
    ["Último momento seguro", task.deadline || "Antes de abandonar la zona"],
    ["Señal visual", task.locationCue || task.screen || task.zone],
    ["Consecuencia", task.missConsequence || "Puede exigir cargar un guardado anterior."],
    ["Recuperación", task.recovery || "Consulta la tarea antes de avanzar."],
    ["Importable", task.importable ? "Sí, cuando el sistema Al Bhed lo permite" : "No"],
  ];
  return entries.flatMap(([term, description]) => [el("dt", { text: term }), el("dd", { text: description })]);
}
