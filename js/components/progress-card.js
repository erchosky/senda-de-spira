import { el, clear } from "../utils/dom.js";

export function ensureProgressPanel(header) {
  let panel = document.querySelector("#global-progress");
  if (panel) return panel;
  panel = el("section", { id: "global-progress", class: "progress-panel", "aria-label": "Progreso global" });
  header.after(panel);
  return panel;
}

export function renderProgressPanel(panel, progress) {
  clear(panel, [
    el("div", { class: "progress-ring", "aria-label": `${progress.percent}% del museo completado` }, [
      el("strong", { text: `${progress.percent}%` }),
      el("small", { text: "Museo" }),
    ]),
    el("div", { class: "progress-copy" }, [
      el("p", { class: "eyebrow", text: "EXPEDIENTE DE CHOSKY" }),
      el("h2", {}, [String(progress.totalDone), el("span", { text: ` / ${progress.totalUnits} verificaciones` })]),
      el("progress", {
        class: "progress-track",
        max: 100,
        value: progress.percent,
        "aria-label": "Progreso global",
      }),
      el("small", {
        text: `${progress.completedTasks}/${progress.countedTasks} hitos · ${progress.captured}/${progress.captureUnits} capturas`,
      }),
    ]),
    el("div", { class: "save-indicator" }, [el("i"), el("span", { text: "Progreso solo en este dispositivo" })]),
  ]);
}
