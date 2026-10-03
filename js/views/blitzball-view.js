import { el, heading } from "../utils/dom.js";
import { renderTaskList, roadmap } from "./view-utils.js";

export async function render(ctx) {
  const catalog = await ctx.loadCatalog("blitzball");
  const ids = new Set(["jecht-shot", "luca-tournament-win", "sigil-wakka"]);
  const tasks = ctx.content.tasks.filter((task) => task.category === "Blitzball" || ids.has(task.id));
  const done = tasks.filter((task) => ctx.store.getState().statuses[task.id] === "done").length;
  return el("section", { class: "workspace" }, [
    heading(
      "RUTA COMPLETA DE RECOMPENSAS",
      "Blitzball sin huecos ni atajos externos",
      `${done}/${tasks.length} comprobaciones`,
    ),
    roadmap(catalog.professional.rewardOrder),
    Array.isArray(catalog.progression) && catalog.progression.length
      ? el("article", { class: "card blitz-progression" }, [
          el("p", { class: "eyebrow", text: "PROGRESIÓN EXACTA · TURBOS DE WAKKA Y SU ARMA" }),
          el("h3", { text: "Qué necesitas para cada premio" }),
          el(
            "div",
            { class: "blitz-steps" },
            catalog.progression.map((row, index) =>
              el("div", { class: `blitz-step ${row.chance !== "100 %" ? "chancy" : ""}` }, [
                el("span", { class: "blitz-index", text: String(index + 1) }),
                el("div", { class: "blitz-body" }, [
                  el("div", { class: "blitz-head" }, [
                    el("strong", { text: row.reward }),
                    el("span", { class: `blitz-chance ${row.chance !== "100 %" ? "warn" : ""}`, text: row.chance }),
                  ]),
                  el("p", { class: "blitz-where" }, [el("b", { text: row.where }), " · ", row.requirement]),
                  row.note ? el("p", { class: "blitz-note", text: row.note }) : null,
                ]),
              ]),
            ),
          ),
        ])
      : null,
    el("div", { class: "grid three" }, [
      method("Ligas", catalog.professional.leagueMethod),
      method("Copas Yevon", catalog.professional.cupMethod),
      method("Plantilla final", catalog.professional.finalSquad),
    ]),
    renderTaskList(tasks, ctx.selectors),
    el(
      "div",
      { class: "grid two" },
      catalog.sections.map((section) =>
        el("article", { class: "card" }, [el("h3", { text: section.title }), el("p", { text: section.body })]),
      ),
    ),
  ]);
}
function method(title, body) {
  return el("article", { class: "card" }, [el("h3", { text: title }), el("p", { text: body })]);
}
