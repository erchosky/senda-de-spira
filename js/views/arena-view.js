import { el, heading } from "../utils/dom.js";
import { renderTaskList } from "./view-utils.js";
import { clampCapture } from "../services/progress-service.js";

export async function render(ctx) {
  const arena = await ctx.loadCatalog("monster-arena");
  const progress = ctx.store.getState();
  const captured = ctx.selectors.globalProgress().captured;
  const creationTasks = ctx.content.tasks.filter((task) => task.category.startsWith("Creaciones "));
  return el("section", { class: "workspace" }, [
    heading(
      "MONSTER ARENA",
      `${captured}/${ctx.content.fiends.length * 10} capturas individuales`,
      `${creationTasks.filter((task) => progress.statuses[task.id] === "done").length}/${creationTasks.length} creaciones`,
    ),
    el("article", { class: "card" }, [
      el("strong", { text: "Ruta óptima: " }),
      "abre la Arena, captura una vez mientras exploras, completa especies, sube a diez y farmea estadísticas.",
    ]),
    el(
      "div",
      { class: "stack" },
      Object.entries(ctx.content.monsterZones).map(([zone, names]) => captureZone(zone, names, progress)),
    ),
    heading("CREACIONES", "13 de zona · 14 de especie · 8 originales"),
    el(
      "div",
      { class: "grid three" },
      arena.details.map(([name, kind, unlock, reward, strategy]) => {
        const task = creationTasks.find((candidate) => candidate.title === `Derrotar a ${name}`);
        return el("article", { class: "card" }, [
          el("p", { class: "eyebrow", text: kind }),
          el("h3", { text: name }),
          el("p", {}, [el("strong", { text: "Desbloqueo: " }), unlock]),
          el("p", {}, [el("strong", { text: "Primera recompensa: " }), reward]),
          el("p", {}, [el("strong", { text: "Estrategia: " }), strategy]),
          task ? renderTaskList([task], ctx.selectors) : null,
        ]);
      }),
    ),
  ]);
}

function captureZone(zone, names, progress) {
  const done = names.reduce((total, name) => total + clampCapture(progress.captures[name] || 0), 0);
  return el("article", { class: "capture-zone" }, [
    el("header", {}, [el("h3", { text: zone }), el("span", { text: `${done}/${names.length * 10}` })]),
    el(
      "div",
      { class: "capture-grid" },
      names.map((name) => {
        const value = progress.captures[name] || 0;
        return el("div", { class: "capture-row" }, [
          el("strong", { title: name, text: name }),
          el(
            "div",
            { class: "capture-buttons", role: "group", "aria-label": `Capturas de ${name}` },
            Array.from({ length: 10 }, (_, index) => {
              const number = index + 1;
              return el("button", {
                class: number <= value ? "is-captured" : "",
                type: "button",
                "data-action": "capture",
                "data-fiend": name,
                "data-count": number,
                "aria-label": `${name}: captura ${number} ${number <= value ? "completada" : "pendiente"}`,
                text: number <= value ? "✓" : number,
              });
            }),
          ),
        ]);
      }),
    ),
  ]);
}
