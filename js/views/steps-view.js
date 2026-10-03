import { el, heading, fragment } from "../utils/dom.js";
import { taskCard } from "../components/task-card.js";

// Riesgos irreversibles: forman el "checklist antes de avanzar de fase".
const CRITICAL_RISKS = new Set(["permanent", "one-shot", "dark-aeon", "decision", "recoverable"]);
const CALLOUT_ICON = { missable: "⚠", tip: "💡", save: "💾", boss: "⚔", decision: "⚖" };
const CALLOUT_LABEL = {
  missable: "Perdible",
  tip: "Consejo",
  save: "Guardado",
  boss: "Jefe",
  decision: "Decisión",
};
const OBJECTIVE_ICON = {
  save: "💾",
  get: "📦",
  boss: "⚔",
  shop: "🛒",
  puzzle: "🧩",
  story: "🎬",
  tip: "💡",
};

// Estado de navegación local: la fase que se está viendo, independiente del
// "capítulo actual" del expediente para que la navegación sea libre.
let currentPhase = null;
let maxPhase = 17;
let guideCache = null;
let deepPhases = null;
const deepCache = new Map();

export function gotoPhase(n) {
  currentPhase = clamp(n, 1, maxPhase);
  globalThis.scrollTo?.(0, 0);
}
export function resetPhase() {
  currentPhase = null;
}

export async function render(ctx) {
  const chapters = ctx.content.chapters;
  maxPhase = chapters.length;
  if (currentPhase === null) currentPhase = clamp(ctx.store.getState().chapter || 1, 1, maxPhase);
  if (!guideCache) guideCache = await ctx.loadCatalog("phase-guide").catch(() => ({}));
  if (!deepPhases)
    deepPhases = new Set((await ctx.loadCatalog("walkthrough/index").catch(() => null))?.deepPhases || []);
  const phase = currentPhase;
  if (!deepCache.has(phase))
    deepCache.set(phase, await ctx.loadCatalog(`walkthrough/phase-${phase}`).catch(() => null));

  const chapter = chapters.find((c) => c.n === phase) || chapters[0];
  const guide = guideCache[String(phase)] || {};
  const deep = deepCache.get(phase);

  const phaseTasks = ctx.content.tasks
    .filter((task) => (task.chapter ?? task.chapterId) === phase)
    .sort((a, b) => (a.order || 500) - (b.order || 500) || a.title.localeCompare(b.title, "es"));
  // Los objetivos y jefes pueden enlazar tareas de otra fase (p. ej. abrir la
  // Arena en el postgame), así que se resuelven contra el índice global.
  const taskById = ctx.content.taskById;

  const countable = phaseTasks.filter((task) => task.countsForCompletion);
  const doneCount = countable.filter((task) => ctx.selectors.taskState(task) === "done").length;
  const critical = phaseTasks.filter((task) => CRITICAL_RISKS.has(task.exitRisk));
  const criticalDone = critical.filter((task) => ctx.selectors.taskState(task) === "done").length;
  const criticalPending = critical.length - criticalDone;

  const body = deep ? immersive(deep, ctx, phaseTasks, taskById) : classic(ctx, chapter, guide, phaseTasks);

  return el("section", { class: "workspace steps-view" }, [
    heading(
      deep ? "GUÍA INMERSIVA" : "GUÍA PASO A PASO",
      `Fase ${phase} · ${chapter.name}`,
      `${doneCount}/${countable.length} hitos de la fase`,
    ),
    phaseStrip(chapters, phase, deepPhases),
    el("article", { class: "card steps-freenav" }, [
      el("p", {
        text: "Navegación libre: muévete a cualquier ciudad cuando quieras, aunque no hayas marcado todo. El checklist solo avisa; nunca bloquea.",
      }),
    ]),
    body,
    criticalChecklist(critical, criticalDone, criticalPending, ctx),
    phaseNav(phase, criticalPending),
  ]);
}

/* ---------- Modo inmersivo (fases ampliadas) ---------- */

function immersive(deep, ctx, phaseTasks, taskById) {
  const used = new Set();
  const sections = (deep.sections || []).map((section) => renderSection(section, ctx, taskById, used));
  (deep.bosses || []).forEach((boss) => boss.taskId && used.add(boss.taskId));

  const remainder = phaseTasks.filter((task) => !used.has(task.id));

  return el("div", { class: "immersive" }, [
    // Portada de la fase.
    el("article", { class: "card phase-lead" }, [
      deep.estimatedTime ? el("span", { class: "lead-time", text: `⏱ ${deep.estimatedTime}` }) : null,
      el("p", { class: "lede", text: deep.lead }),
      Array.isArray(deep.newMechanics) && deep.newMechanics.length
        ? el("div", { class: "mechanic-chips" }, [
            el("span", { class: "chips-label", text: "Novedades:" }),
            ...deep.newMechanics.map((m) => el("span", { class: "mechanic-chip", text: m })),
          ])
        : null,
      deep.gridNote
        ? el("div", { class: "grid-note" }, [el("strong", { text: "Rejilla estándar · " }), deep.gridNote])
        : null,
    ]),

    // Secciones narrativas por área.
    ...sections,

    // Tablas de datos de jefes.
    Array.isArray(deep.bosses) && deep.bosses.length
      ? el("article", { class: "card boss-data" }, [
          el("p", { class: "eyebrow", text: "DATOS Y TÁCTICA DE JEFES" }),
          el(
            "div",
            { class: "boss-grid" },
            deep.bosses.map((boss) => bossCard(boss, ctx, taskById)),
          ),
        ])
      : null,

    // Checklist resumen de fin de fase.
    Array.isArray(deep.checklist) && deep.checklist.length
      ? el("article", { class: "card phase-checklist" }, [
          el("p", { class: "eyebrow", text: deep.checklistTitle || "CHECKLIST ANTES DE AVANZAR" }),
          el(
            "ul",
            { class: "check-list" },
            deep.checklist.map((item) => el("li", { text: item })),
          ),
        ])
      : null,

    // Extras profundos.
    extrasCard(deep),

    // Pasos restantes no incluidos en secciones (nada se pierde).
    remainder.length
      ? el("article", { class: "card steps-full" }, [
          el("p", { class: "eyebrow", text: "OTROS PASOS DE LA FASE" }),
          el("h2", { text: "Coleccionables y extras de la fase" }),
          freeTaskList(remainder, ctx),
        ])
      : null,
  ]);
}

function renderSection(section, ctx, taskById, used) {
  (section.objectives || []).forEach((o) => o.linkTask && used.add(o.linkTask));
  const stepTasks = (section.steps || [])
    .map((id) => {
      used.add(id);
      return taskById.get(id);
    })
    .filter(Boolean);
  return el("article", { class: "card wt-section" }, [
    el("header", { class: "wt-section-head" }, [
      el("p", { class: "eyebrow", text: "ÁREA" }),
      el("h2", { text: section.area }),
    ]),
    section.map
      ? el("figure", { class: "wt-map" }, [
          el("img", {
            src: `./assets/walkthrough/${section.map}.svg`,
            alt: `Mapa de ruta: ${section.area}`,
            loading: "lazy",
          }),
        ])
      : null,
    section.body && section.body.length
      ? el(
          "div",
          { class: "wt-prose" },
          section.body.map((p) => el("p", { text: p })),
        )
      : null,
    Array.isArray(section.callouts) && section.callouts.length
      ? el(
          "div",
          { class: "callouts" },
          section.callouts.map((c) => callout(c)),
        )
      : null,
    Array.isArray(section.objectives) && section.objectives.length
      ? el(
          "div",
          { class: "objectives" },
          section.objectives.map((o) => objective(o, ctx, taskById)),
        )
      : null,
    stepTasks.length
      ? el("div", { class: "wt-steps" }, [
          el("p", { class: "wt-steps-label", text: "Marca a medida que avanzas:" }),
          freeTaskList(stepTasks, ctx),
        ])
      : null,
  ]);
}

function objective(o, ctx, taskById) {
  const kind = OBJECTIVE_ICON[o.kind] ? o.kind : "get";
  const task = o.linkTask ? taskById.get(o.linkTask) : null;
  const real = task ? ctx.selectors.taskState(task) : null;
  const done = real === "done";
  return el(
    "article",
    { class: `objective kind-${kind} ${done ? "done" : ""}`, dataset: task ? { taskId: task.id } : {} },
    [
      el("header", { class: "obj-head" }, [
        task
          ? el("button", {
              class: "task-toggle",
              type: "button",
              "data-action": "task-toggle",
              "aria-label": `${done ? "Desmarcar" : "Marcar"} ${o.title}`,
              "aria-pressed": done ? "true" : "false",
              text: done ? "✓" : "",
            })
          : el("span", { class: "obj-icon", text: OBJECTIVE_ICON[kind] }),
        el("div", { class: "obj-title-wrap" }, [
          el("h3", { text: o.title }),
          o.reward ? el("span", { class: "obj-reward", text: `🎁 ${o.reward}` }) : null,
        ]),
      ]),
      o.stat ? el("p", { class: "obj-stat", text: o.stat }) : null,
      o.intro ? el("p", { class: "obj-intro", text: o.intro }) : null,
      Array.isArray(o.steps) && o.steps.length
        ? el(
            "ol",
            { class: "obj-steps" },
            o.steps.map((s) => el("li", { text: s })),
          )
        : null,
      o.note ? el("p", { class: "obj-note", text: o.note }) : null,
    ],
  );
}

function callout(c) {
  const type = CALLOUT_ICON[c.type] ? c.type : "tip";
  return el("div", { class: `callout callout-${type}` }, [
    el("span", { class: "callout-badge", text: `${CALLOUT_ICON[type]} ${CALLOUT_LABEL[type]}` }),
    el("p", { text: c.text }),
  ]);
}

function bossCard(boss, ctx, taskById) {
  const task = boss.taskId ? taskById.get(boss.taskId) : null;
  const state = task ? ctx.selectors.taskState(task) : null;
  const stats = [
    ["HP", boss.hp],
    ["AP", boss.ap],
    ["Debilidad", boss.weak],
    ["Robar", boss.steal],
    ["Botín", boss.drop],
    ["Overdrive", boss.overdrive],
  ].filter(([, v]) => v);
  return el("article", { class: "boss-card", dataset: task ? { taskId: task.id } : {} }, [
    el("header", { class: "boss-card-head" }, [
      task
        ? el("button", {
            class: "task-toggle",
            type: "button",
            "data-action": "task-toggle",
            "aria-label": `${state === "done" ? "Desmarcar" : "Marcar derrotado"} ${boss.name}`,
            "aria-pressed": state === "done" ? "true" : "false",
            text: state === "done" ? "✓" : "",
          })
        : null,
      el("h3", { text: boss.name }),
    ]),
    el(
      "dl",
      { class: "boss-stats" },
      stats.flatMap(([k, v]) => [el("dt", { text: k }), el("dd", { text: v })]),
    ),
    Array.isArray(boss.strategy) && boss.strategy.length
      ? el(
          "ul",
          { class: "boss-strategy" },
          boss.strategy.map((s) => el("li", { text: s })),
        )
      : null,
  ]);
}

function extrasCard(deep) {
  const blocks = [
    ["Farmeo y preparación", deep.farming],
    ["Rutas alternativas", deep.altRoutes],
    ["Diferencias de versión", deep.versionNotes],
    ["Consejos de la comunidad", deep.community],
  ].filter(([, list]) => Array.isArray(list) && list.length);
  if (!blocks.length) return null;
  return el("article", { class: "card wt-extras" }, [
    el("p", { class: "eyebrow", text: "PROFUNDIDAD EXTRA" }),
    ...blocks.map(([title, list]) =>
      el("section", { class: "extra-block" }, [
        el("h3", { text: title }),
        el(
          "ul",
          {},
          list.map((item) => el("li", { text: item })),
        ),
      ]),
    ),
  ]);
}

/* ---------- Modo clásico (fases aún no ampliadas) ---------- */

function classic(ctx, chapter, guide, phaseTasks) {
  const groups = groupBy(phaseTasks, (task) => task.exitGroup || `${task.zone || "Zona"}`);
  return el("div", { class: "classic" }, [
    el("article", { class: "card phase-overview" }, [
      el("h2", { text: "Objetivo de la fase" }),
      el("p", { class: "lede", text: chapter.objective || "" }),
      el("div", { class: "phase-facts" }, [
        fact("Guardado recomendado", chapter.save),
        fact("Enemigos de zona", chapter.enemies),
        fact("Captura", chapter.capture),
        fact("Tienda", chapter.shop),
      ]),
      el("p", {
        class: "expand-hint",
        text: "Esta fase se mostrará como guía inmersiva completa en una próxima ampliación.",
      }),
    ]),
    guide.overview || guide.bosses || guide.tips
      ? el("article", { class: "card brady-card" }, [
          el("p", { class: "eyebrow", text: "ESTRATEGIA · SÍNTESIS BRADYGAMES" }),
          guide.overview ? el("p", { class: "lede", text: guide.overview }) : null,
          Array.isArray(guide.tips) && guide.tips.length
            ? el(
                "ul",
                { class: "brady-tips" },
                guide.tips.map((tip) => el("li", { text: tip })),
              )
            : null,
          Array.isArray(guide.bosses) && guide.bosses.length
            ? el("div", { class: "boss-list" }, [
                el("h3", { text: "Jefes de la fase" }),
                ...guide.bosses.map((boss) =>
                  el("div", { class: "boss-tip" }, [el("strong", { text: boss.name }), el("p", { text: boss.tip })]),
                ),
              ])
            : null,
        ])
      : null,
    el("article", { class: "card steps-full" }, [
      el("p", { class: "eyebrow", text: "TODOS LOS PASOS DE LA FASE" }),
      el("h2", { text: "Ruta detallada por zona" }),
      ...Object.entries(groups).map(([group, tasks]) => stepGroup(group, tasks, ctx)),
    ]),
  ]);
}

/* ---------- Comunes ---------- */

function criticalChecklist(critical, criticalDone, criticalPending, ctx) {
  return el("article", { class: `card critical-checklist ${criticalPending ? "has-pending" : "all-done"}` }, [
    el("header", { class: "critical-heading" }, [
      el("div", {}, [
        el("p", { class: "eyebrow", text: "CHECKLIST ANTES DE AVANZAR DE FASE" }),
        el("h2", { text: criticalCaption(critical.length, criticalPending) }),
      ]),
      el("div", { class: "critical-heading-actions" }, [
        el("span", {
          class: `critical-badge ${criticalPending ? "pending" : "done"}`,
          text: `${criticalDone}/${critical.length}`,
        }),
        el("button", {
          type: "button",
          class: "text-button",
          "data-action": "navigate",
          "data-route": "missables",
          text: "Ver todos los perdibles →",
        }),
      ]),
    ]),
    critical.length
      ? freeTaskList(critical, ctx)
      : el("p", { text: "Esta fase no tiene acciones irreversibles: avanza con tranquilidad." }),
  ]);
}

function phaseStrip(chapters, phase, deep) {
  return el(
    "nav",
    { class: "phase-strip", "aria-label": "Fases de la partida" },
    chapters.map((chapter) =>
      el("button", {
        type: "button",
        class: `phase-chip ${chapter.n === phase ? "current" : ""} ${deep.has(chapter.n) ? "deep" : ""}`,
        "data-action": "phase-goto",
        "data-phase": chapter.n,
        "aria-current": chapter.n === phase ? "true" : null,
        title: deep.has(chapter.n) ? "Guía inmersiva completa" : null,
        text: `${chapter.n}. ${chapter.name}`,
      }),
    ),
  );
}

function phaseNav(phase, criticalPending) {
  return el("div", { class: "phase-nav" }, [
    el("button", {
      type: "button",
      class: "secondary",
      "data-action": "phase-goto",
      "data-phase": phase - 1,
      disabled: phase <= 1,
      text: "‹ Fase anterior",
    }),
    criticalPending
      ? el("p", {
          class: "phase-nav-note",
          text: `Quedan ${criticalPending} acciones irreversibles sin marcar. Puedes avanzar igual, pero revísalas si buscas el 100 %.`,
        })
      : el("p", { class: "phase-nav-note ok", text: "Fase sin pendientes irreversibles. ¡Listo para avanzar!" }),
    el("button", {
      type: "button",
      class: "primary",
      "data-action": "phase-goto",
      "data-phase": phase + 1,
      disabled: phase >= maxPhase,
      text: "Siguiente fase ›",
    }),
  ]);
}

function stepGroup(group, tasks, ctx) {
  const first = tasks[0];
  const label = [first.region, first.zone, first.subzone].filter(Boolean).join(" › ") || group;
  return el("section", { class: "step-group" }, [
    el("header", { class: "step-group-heading" }, [
      el("h3", { text: label }),
      el("small", { text: `${tasks.length} pasos` }),
    ]),
    freeTaskList(tasks, ctx),
  ]);
}

// Lista de tareas con el ✓ siempre activable: la navegación y el marcado son
// libres; mostramos como "disponible" lo que el expediente aún considera
// bloqueado por capítulo. El estado real del store no se altera.
function freeTaskList(tasks, ctx) {
  if (!tasks.length) return el("div", { class: "empty-state", text: "No hay pasos para esta sección." });
  return el(
    "div",
    { class: "task-list" },
    fragment(
      tasks.map((task) => {
        const real = ctx.selectors.taskState(task);
        const display = real === "unavailable" || real === "blocked" ? "available" : real;
        return taskCard(task, display, ctx.selectors.isFavorite(task));
      }),
    ),
  );
}

function fact(title, value) {
  if (!value) return null;
  return el("div", { class: "phase-fact" }, [
    el("span", { class: "phase-fact-title", text: title }),
    el("span", { text: value }),
  ]);
}
function criticalCaption(total, pending) {
  if (!total) return "Sin acciones irreversibles";
  if (!pending) return "Todo lo irreversible está resuelto";
  return "Revisa esto antes de dejar la ciudad";
}
function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
function groupBy(items, keyFor) {
  return items.reduce((groups, item) => {
    const key = keyFor(item);
    (groups[key] ||= []).push(item);
    return groups;
  }, {});
}
