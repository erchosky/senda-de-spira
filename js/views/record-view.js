import { el, heading } from "../utils/dom.js";
import { formatDate } from "../utils/formatting.js";
import { STATE_LABELS } from "../config.js";

export async function render(ctx) {
  const progress = ctx.store.getState();
  return el("section", { class: "workspace" }, [
    heading("CUADERNO DE CAMPO", "Estadísticas, equipo y decisiones de Chosky"),
    el("div", { class: "notebook" }, [
      note("NOTAS DE RUTA", "notes", progress.notes, "Guardados, tareas pospuestas, rutas de farmeo…"),
      note("ESTADÍSTICAS", "stats", progress.stats, "Tidus · FUE 255 · DEF 255 · RAP 170…"),
      note("EQUIPAMIENTO", "gear", progress.gear, "Tidus · Auto-Haste / Auto-Protect…"),
    ]),
    el("article", { class: "card" }, [
      el("div", { class: "section-heading" }, [
        el("div", {}, [
          el("p", { class: "eyebrow", text: "HISTORIAL Y DESHACER" }),
          el("h3", { text: "Últimos cambios importantes" }),
        ]),
        el("button", { "data-action": "undo", disabled: !progress.history.length, text: "Deshacer último marcado" }),
      ]),
      progress.history.length
        ? el(
            "div",
            { class: "history-list" },
            progress.history
              .slice(0, 30)
              .map((item) =>
                el("p", { class: "history-item" }, [
                  el("span", { class: `tag ${item.state}`, text: STATE_LABELS[item.state] }),
                  el("span", { text: item.title }),
                  el("time", { text: formatDate(item.at) }),
                ]),
              ),
          )
        : el("p", { class: "muted", text: "Todavía no hay cambios." }),
    ]),
  ]);
}
function note(label, field, value, placeholder) {
  return el("article", { class: "card" }, [
    el("label", { class: "eyebrow", for: `note-${field}`, text: label }),
    el("textarea", { id: `note-${field}`, value, placeholder, "data-note": field }),
  ]);
}
