import { el, heading, fragment } from "../utils/dom.js";
import { TASK_STATES, STATE_LABELS } from "../config.js";

// Clasificación de severidad de cada acción irreversible.
const RISK = {
  permanent: { label: "Se pierde para siempre", rank: 5, cls: "risk-permanent" },
  "dark-aeon": { label: "Se bloquea con un Eón Oscuro", rank: 4, cls: "risk-dark" },
  "one-shot": { label: "Única oportunidad", rank: 3, cls: "risk-oneshot" },
  decision: { label: "Decisión irreversible", rank: 2, cls: "risk-decision" },
  recoverable: { label: "Recuperable con esfuerzo", rank: 1, cls: "risk-recoverable" },
};
function riskOf(task) {
  return RISK[task.exitRisk] || RISK["one-shot"];
}

const FILTERS = [
  ["pending", "Pendientes"],
  ["urgent", "Ya deberías tenerlos"],
  ["missed", "Perdidos"],
  ["done", "Conseguidos"],
  ["all", "Todos"],
];
let filter = "pending";

export function setFilter(value) {
  if (FILTERS.some(([id]) => id === value)) filter = value;
}
export function resetFilter() {
  filter = "pending";
}

export async function render(ctx) {
  const chapters = ctx.content.chapters;
  const currentZone = ctx.store.getState().chapter || 1;
  const chapterName = (n) => chapters.find((c) => c.n === n)?.name || `Fase ${n}`;

  const all = ctx.content.tasks
    .filter((task) => task.exitRisk && task.exitRisk !== "none")
    .map((task) => ({ task, chapter: task.chapter ?? task.chapterId ?? 17, state: ctx.selectors.taskState(task) }))
    .sort((a, b) => a.chapter - b.chapter || (a.task.order || 500) - (b.task.order || 500));

  const isDone = (row) => row.state === "done";
  const isMissed = (row) => row.state === "missed";
  const isPending = (row) => !isDone(row) && !isMissed(row);
  const isUrgent = (row) => isPending(row) && row.chapter <= currentZone;

  const pending = all.filter(isPending);
  const urgent = all.filter(isUrgent);
  const missed = all.filter(isMissed);
  const done = all.filter(isDone);

  const shown = all.filter((row) => {
    if (filter === "all") return true;
    if (filter === "pending") return isPending(row);
    if (filter === "urgent") return isUrgent(row);
    if (filter === "missed") return isMissed(row);
    if (filter === "done") return isDone(row);
    return true;
  });

  const groups = groupByChapter(shown);

  return el("section", { class: "workspace missables-view" }, [
    heading(
      "PERDIBLES · SEGURIDAD ANTIPÉRDIDA",
      "Nada se pierde sin que lo sepas",
      `${all.length} acciones irreversibles`,
    ),

    // Panel de estado con el aviso clave.
    el("article", { class: `card missable-summary ${urgent.length ? "danger" : "safe"}` }, [
      el("div", { class: "missable-stats" }, [
        stat(urgent.length, "Ya deberías tenerlos", "urgent"),
        stat(pending.length, "Pendientes en total", "pending"),
        stat(missed.length, "Marcados como perdidos", "missed"),
        stat(done.length, "Conseguidos", "done"),
      ]),
      urgent.length
        ? el("p", { class: "missable-alert danger", dataset: { action: "missable-filter", value: "urgent" } }, [
            el("strong", { text: `⚠ Atención: ${urgent.length} perdibles siguen sin marcar` }),
            ` en fases hasta tu zona actual (${currentZone}. ${chapterName(currentZone)}). Revísalos: puede que ya hayas pasado por su ubicación.`,
          ])
        : el("p", { class: "missable-alert safe" }, [
            el("strong", { text: "✓ Sin perdibles atrasados." }),
            " No tienes nada irreversible pendiente en las fases por las que ya has pasado.",
          ]),
      el("p", { class: "missable-note" }, [
        el("strong", { text: "Rejilla estándar (esferas básicas): " }),
        "los perdibles de esta lista NO dependen del tipo de rejilla; son los mismos en estándar y experta. Puedes seguir tu partida con tranquilidad marcando aquí lo que vayas consiguiendo.",
      ]),
    ]),

    // Filtros.
    el(
      "div",
      { class: "missable-filters", role: "group", "aria-label": "Filtrar perdibles" },
      FILTERS.map(([id, label]) =>
        el("button", {
          type: "button",
          class: `chip ${filter === id ? "active" : ""}`,
          "data-action": "missable-filter",
          "data-value": id,
          "aria-pressed": filter === id ? "true" : "false",
          text: `${label} · ${countFor(id, { pending, urgent, missed, done, all })}`,
        }),
      ),
    ),

    // Leyenda de severidad.
    el("div", { class: "risk-legend" }, [
      legend("risk-permanent", "Se pierde para siempre"),
      legend("risk-dark", "Se bloquea con un Eón Oscuro"),
      legend("risk-oneshot", "Única oportunidad"),
      legend("risk-decision", "Decisión irreversible"),
      legend("risk-recoverable", "Recuperable con esfuerzo"),
    ]),

    shown.length
      ? fragment(
          Object.entries(groups).map(([chapter, rows]) =>
            el("article", { class: "card missable-group" }, [
              el("header", { class: "missable-group-heading" }, [
                el("h2", { text: `Fase ${chapter} · ${chapterName(Number(chapter))}` }),
                el("small", { text: `${rows.length} perdibles` }),
              ]),
              el("div", { class: "missable-list" }, fragment(rows.map((row) => missableRow(row)))),
            ]),
          ),
        )
      : el("div", { class: "empty-state", text: "No hay perdibles que coincidan con este filtro." }),
  ]);
}

function missableRow(row) {
  const { task, state } = row;
  const risk = riskOf(task);
  const recoverable = task.exitRisk === "recoverable" || task.exitRisk === "dark-aeon";
  return el("article", { class: `missable-row ${state} ${risk.cls}`, dataset: { taskId: task.id } }, [
    el("button", {
      class: "task-toggle",
      type: "button",
      "data-action": "task-toggle",
      "aria-label": `${state === "done" ? "Desmarcar" : "Marcar conseguido"} ${task.title}`,
      "aria-pressed": state === "done" ? "true" : "false",
      text: state === "done" ? "✓" : state === "missed" ? "✕" : "",
    }),
    el("div", { class: "missable-body" }, [
      el("div", { class: "missable-tags" }, [
        el("span", { class: `risk-badge ${risk.cls}`, text: risk.label }),
        el("span", { class: "missable-cat", text: task.category }),
        state === "done" ? el("span", { class: "state-pill done", text: "Conseguido" }) : null,
        state === "missed" ? el("span", { class: "state-pill missed", text: "Perdido" }) : null,
      ]),
      el("h3", { text: task.title }),
      task.description ? el("p", { class: "missable-desc", text: task.description }) : null,
      el("dl", { class: "missable-facts" }, [
        factRow("⏰ Último momento seguro", task.deadline || `Antes de dejar ${task.zone || "la zona"}`),
        factRow("📍 Dónde", task.locationCue || task.screen || task.zone),
        factRow("❌ Si lo pierdes", task.missConsequence || "Consulta la ficha antes de avanzar."),
        factRow(
          recoverable ? "♻ Recuperación" : "⛔ Recuperación",
          recoverable ? task.recovery || "Recuperable más adelante." : "No recuperable en esta partida.",
        ),
      ]),
    ]),
    el("div", { class: "missable-actions" }, [
      el(
        "select",
        { "data-action": "task-state", "aria-label": `Estado de ${task.title}` },
        TASK_STATES.map((value) => el("option", { value, selected: value === state, text: STATE_LABELS[value] })),
      ),
    ]),
  ]);
}

function factRow(term, value) {
  return fragment([el("dt", { text: term }), el("dd", { text: value })]);
}
function stat(value, label, kind) {
  return el("div", { class: `missable-stat ${kind}` }, [
    el("strong", { text: String(value) }),
    el("span", { text: label }),
  ]);
}
function legend(cls, label) {
  return el("span", { class: "legend-item" }, [el("i", { class: `swatch ${cls}` }), label]);
}
function countFor(id, sets) {
  if (id === "all") return sets.all.length;
  return sets[id].length;
}
function groupByChapter(rows) {
  return rows.reduce((groups, row) => {
    (groups[row.chapter] ||= []).push(row);
    return groups;
  }, {});
}
