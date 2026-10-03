import { el, heading, clear } from "../utils/dom.js";
import { filterPanel } from "../components/filter-panel.js";
import { renderTaskList } from "./view-utils.js";

const PAGE_SIZE = 120;
let visibleLimit = PAGE_SIZE;

export async function render(ctx) {
  const filters = ctx.store.getState().filters;
  const { filtered, shown } = select(ctx);

  return el("section", { class: "workspace route-view" }, [
    heading(
      "REGIÓN › ZONA › SUBZONA › PANTALLA",
      "Ruta microcronológica y checklist completo",
      `${filtered.length} resultados`,
    ),
    el("article", { class: "card alert" }, [
      el("strong", { text: "Regla de salida: " }),
      "una acción irreversible debe quedar completada o marcada como perdida antes de abandonar su subzona.",
    ]),
    filterPanel(filters, ctx.content.categories),
    el("div", { class: "route-results" }, results(ctx, filtered, shown)),
  ]);
}

/**
 * Actualiza solo los resultados y el estado de los filtros sin reconstruir el
 * buscador, para no robar el foco ni cerrar el teclado mientras se escribe.
 */
export function refreshResults(ctx, root) {
  const container = root.querySelector(".route-results");
  if (!container) return false;
  const filters = ctx.store.getState().filters;
  const { filtered, shown } = select(ctx);
  const count = root.querySelector(".route-view > .section-heading small");
  if (count) count.textContent = `${filtered.length} resultados`;
  for (const toggle of root.querySelectorAll('[data-action="warnings-filter"], [data-action="favorites-filter"]')) {
    const key = toggle.dataset.action === "warnings-filter" ? "warningsOnly" : "favoritesOnly";
    toggle.setAttribute("aria-pressed", filters[key] ? "true" : "false");
  }
  for (const control of root.querySelectorAll("select[data-filter]")) {
    control.value = filters[control.dataset.filter];
  }
  clear(container, results(ctx, filtered, shown));
  return true;
}

function select(ctx) {
  const filters = ctx.store.getState().filters;
  const searched = ctx.search.search(filters.query);
  const filtered = searched.filter(
    (task) =>
      (filters.category === "Todas" || task.category === filters.category) &&
      (filters.state === "all" || ctx.selectors.taskState(task) === filters.state) &&
      (!filters.warningsOnly || Boolean(task.warning)) &&
      (!filters.favoritesOnly || ctx.selectors.isFavorite(task)),
  );
  const sorted = filtered
    .slice()
    .sort(
      (a, b) =>
        (a.chapter || 17) - (b.chapter || 17) ||
        (a.order || 500) - (b.order || 500) ||
        a.title.localeCompare(b.title, "es"),
    );
  return { filtered, shown: sorted.slice(0, visibleLimit) };
}

function results(ctx, filtered, shown) {
  const groups = groupBy(shown, (task) => task.exitGroup || `${task.chapter}-${task.zone}`);
  return [
    el("p", { class: "result-count", text: `Mostrando ${shown.length} de ${filtered.length} tareas` }),
    ...Object.entries(groups).map(([group, tasks]) => subzone(group, tasks, ctx)),
    shown.length < filtered.length
      ? el("button", {
          class: "primary",
          "data-action": "load-more",
          text: `Mostrar ${Math.min(PAGE_SIZE, filtered.length - shown.length)} tareas más`,
        })
      : null,
  ];
}

function subzone(group, tasks, ctx) {
  const first = tasks[0];
  return el("article", { class: "subzone-group", dataset: { exitGroup: group } }, [
    el("header", { class: "subzone-heading" }, [
      el("div", {}, [
        el("p", { class: "eyebrow", text: `CAPÍTULO ${first.chapter}` }),
        el("h2", { text: [first.region, first.zone, first.subzone].filter(Boolean).join(" › ") }),
      ]),
      el("small", { text: `${tasks.length} acciones` }),
    ]),
    renderTaskList(tasks, ctx.selectors),
  ]);
}

export function loadMore() {
  visibleLimit += PAGE_SIZE;
}
export function resetPagination() {
  visibleLimit = PAGE_SIZE;
}

function groupBy(items, keyFor) {
  return items.reduce((groups, item) => {
    const key = keyFor(item);
    (groups[key] ||= []).push(item);
    return groups;
  }, {});
}
