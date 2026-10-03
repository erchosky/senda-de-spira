import { el, heading } from "../utils/dom.js";
import { metric } from "./view-utils.js";

export async function render(ctx) {
  const { content, store, selectors } = ctx;
  const progress = store.getState();
  const lastTask = content.taskById.get(progress.lastTaskId);
  const chapter = content.chapters.find((item) => item.n === progress.chapter) || content.chapters[0];
  const next = selectors.nextTask();
  const chapterPending = content.tasks.filter(
    (task) => task.chapter === chapter.n && progress.statuses[task.id] !== "done",
  );
  const nearbyWarnings = content.tasks.filter(
    (task) =>
      task.warning && (task.chapter || 17) <= chapter.n + 1 && !["done", "missed"].includes(progress.statuses[task.id]),
  );
  const celestial = content.tasks.filter((task) => task.id.startsWith("upgrade2-"));
  const aeonIds = new Set([
    "aeon-valefor",
    "aeon-ifrit",
    "aeon-ixion",
    "aeon-shiva",
    "aeon-bahamut",
    "yojimbo",
    "anima",
    "magus",
  ]);
  const aeonTasks = content.tasks.filter((task) => aeonIds.has(task.id));
  const creations = content.tasks.filter((task) => task.category.startsWith("Creaciones "));
  const dark = content.tasks.filter((task) => task.category === "Dark Aeons");
  const prep = content.tasks.filter((task) =>
    ["Tablero", "Estadísticas", "Equipo endgame", "Materiales"].includes(task.category),
  );

  // Aviso antipérdida: acciones irreversibles de fases por las que ya has pasado.
  const irreversible = content.tasks.filter((task) => task.exitRisk && task.exitRisk !== "none");
  const overdue = irreversible.filter(
    (task) =>
      (task.chapter ?? task.chapterId ?? 17) <= chapter.n && !["done", "missed"].includes(progress.statuses[task.id]),
  );
  const upcoming = irreversible.filter(
    (task) =>
      (task.chapter ?? task.chapterId ?? 17) === chapter.n + 1 &&
      !["done", "missed"].includes(progress.statuses[task.id]),
  );

  return el("section", { class: "workspace" }, [
    heading("CENTRO DE MANDO", `Capítulo ${chapter.n} · ${chapter.name}`, `${chapterPending.length} pendientes`),

    // Panel antipérdida, lo primero que se ve.
    el("article", { class: `card missable-radar ${overdue.length ? "danger" : "safe"}` }, [
      el("div", { class: "radar-main" }, [
        el("div", { class: "radar-figure" }, [
          el("strong", { text: String(overdue.length) }),
          el("span", { text: overdue.length === 1 ? "atrasado" : "atrasados" }),
        ]),
        el("div", { class: "radar-copy" }, [
          el("p", { class: "eyebrow", text: "RADAR ANTIPÉRDIDA" }),
          el("h2", {
            text: overdue.length
              ? "Revisa esto: puede que ya hayas pasado de largo"
              : "Todo en orden, no arrastras perdibles",
          }),
          el("p", {
            text: overdue.length
              ? `Tienes ${overdue.length} acciones irreversibles sin marcar en fases hasta tu zona actual. Compruébalas antes de seguir avanzando.`
              : `Sin acciones irreversibles pendientes hasta la fase ${chapter.n}. ${upcoming.length ? `En la siguiente fase te esperan ${upcoming.length}.` : "Sigue así."}`,
          }),
        ]),
      ]),
      overdue.length
        ? el(
            "ul",
            { class: "radar-list" },
            overdue
              .slice(0, 5)
              .map((task) =>
                el("li", {}, [
                  el("strong", { text: task.title }),
                  ` — ${task.deadline || task.zone || "revisa la ficha"}`,
                ]),
              ),
          )
        : null,
      el("div", { class: "radar-actions" }, [
        el("button", {
          class: overdue.length ? "primary" : "",
          "data-action": "navigate",
          "data-route": "missables",
          text: overdue.length ? `Abrir los ${overdue.length} perdibles atrasados →` : "Ver todos los perdibles →",
        }),
        el("button", { "data-action": "navigate", "data-route": "steps", text: "Guía paso a paso →" }),
      ]),
    ]),

    el("div", { class: "dashboard-grid" }, [
      el("article", { class: "card gold hero-card" }, [
        el("p", { class: "eyebrow", text: "OBJETIVO ACTUAL" }),
        el("h2", { text: chapter.name }),
        el("p", { text: chapter.objective }),
        el("button", {
          class: "primary",
          "data-action": "navigate",
          "data-route": "guide",
          text: "Abrir Guíame paso a paso →",
        }),
      ]),
      el("article", { class: "card alert" }, [
        el("p", { class: "eyebrow", text: "PRÓXIMO OBJETIVO ÓPTIMO" }),
        el("h3", { text: next?.title || "Expediente completado" }),
        el("p", { text: next?.whyNow || "No quedan hitos abiertos." }),
        next?.warning ? el("span", { class: "tag warning", text: next.warning }) : null,
      ]),
      lastTask
        ? el("article", { class: "card" }, [
            el("p", { class: "eyebrow", text: "ÚLTIMO PASO CONSULTADO" }),
            el("h3", { text: lastTask.title }),
            el("p", { text: `${lastTask.region} · ${lastTask.zone}` }),
            el("button", {
              "data-action": "resume-task",
              "data-task-id": lastTask.id,
              text: "Volver a este paso",
            }),
          ])
        : null,
      el("div", { class: "metric-strip" }, [
        metric(
          "Armas celestiales",
          `${celestial.filter((task) => progress.statuses[task.id] === "done").length}/${celestial.length}`,
        ),
        metric(
          "Eones",
          `${aeonTasks.filter((task) => progress.statuses[task.id] === "done").length}/${aeonTasks.length}`,
        ),
        metric(
          "Creaciones Arena",
          `${creations.filter((task) => progress.statuses[task.id] === "done").length}/${creations.length}`,
        ),
        metric("Dark Aeons", `${dark.filter((task) => progress.statuses[task.id] === "done").length}/${dark.length}`),
        metric(
          "Preparación final",
          `${prep.filter((task) => progress.statuses[task.id] === "done").length}/${prep.length}`,
        ),
      ]),
      el("article", { class: "card" }, [
        el("p", { class: "eyebrow", text: "AVISOS CERCANOS" }),
        nearbyWarnings.length
          ? el(
              "div",
              { class: "stack" },
              nearbyWarnings
                .slice(0, 7)
                .map((task) => el("p", {}, [el("strong", { text: task.title }), " · ", task.deadline || task.zone])),
            )
          : el("p", { class: "muted", text: "No hay avisos inmediatos sin confirmar." }),
      ]),
      el("article", { class: "card" }, [
        el("p", { class: "eyebrow", text: "ANTES DE CONTINUAR" }),
        el("p", { text: chapter.save }),
        el("p", { text: chapter.capture }),
        el("p", { text: chapter.shop }),
      ]),
      categoryPreview(ctx),
    ]),
  ]);
}
function categoryPreview({ content, store, selectors }) {
  return el("article", { class: "card wide" }, [
    el("p", { class: "eyebrow", text: "PROGRESO POR CATEGORÍAS" }),
    el(
      "div",
      { class: "category-grid" },
      content.museum.categories.slice(0, 12).map((definition) => {
        const result = definition.capture
          ? { done: selectors.globalProgress().captured, total: selectors.globalProgress().captureUnits }
          : categoryResult(definition, content, store.getState());
        return el("div", { class: "category-card" }, [
          el("header", {}, [
            el("span", { text: definition.name }),
            el("strong", { text: `${result.done}/${result.total}` }),
          ]),
          el("progress", {
            class: "progress-track",
            max: result.total || 1,
            value: result.done,
            "aria-label": `Progreso de ${definition.name}`,
          }),
        ]);
      }),
    ),
  ]);
}
function categoryResult(definition, content, progress) {
  const ids = new Set(definition.taskIds || []);
  const tasks = content.tasks.filter(
    (task) => task.countsForCompletion && ((definition.categories || []).includes(task.category) || ids.has(task.id)),
  );
  return { done: tasks.filter((task) => progress.statuses[task.id] === "done").length, total: tasks.length };
}
