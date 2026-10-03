import { STATE_LABELS, TASK_STATES } from "../config.js";
import { el } from "../utils/dom.js";

export function filterPanel(filters, categories) {
  return el("section", { class: "filter-panel", "aria-label": "Filtros de la ruta" }, [
    el("label", {}, [
      "Buscar",
      el("input", {
        type: "search",
        value: filters.query,
        placeholder: "Objeto, NPC, zona, recompensa…",
        "data-filter": "query",
      }),
    ]),
    el("label", {}, [
      "Categoría",
      el(
        "select",
        { "data-filter": "category" },
        categories.map((name) => el("option", { value: name, selected: name === filters.category, text: name })),
      ),
    ]),
    el("label", {}, [
      "Estado",
      el("select", { "data-filter": "state" }, [
        el("option", { value: "all", selected: filters.state === "all", text: "Todos" }),
        ...TASK_STATES.map((state) =>
          el("option", { value: state, selected: filters.state === state, text: STATE_LABELS[state] }),
        ),
      ]),
    ]),
    el("button", {
      class: "toggle",
      type: "button",
      "data-action": "warnings-filter",
      "aria-pressed": filters.warningsOnly ? "true" : "false",
      text: "Solo avisos",
    }),
    el("button", {
      class: "toggle",
      type: "button",
      "data-action": "favorites-filter",
      "aria-pressed": filters.favoritesOnly ? "true" : "false",
      text: "Solo favoritos",
    }),
  ]);
}
