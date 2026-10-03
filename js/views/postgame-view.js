import { el, heading } from "../utils/dom.js";
import { renderTaskList, roadmap } from "./view-utils.js";

export async function render(ctx) {
  const [equipment, bosses, yojimbo] = await Promise.all([
    ctx.loadCatalog("equipment"),
    ctx.loadCatalog("bosses"),
    ctx.loadCatalog("yojimbo-professional"),
  ]);
  const armor = ctx.content.tasks.filter((task) => task.category === "Equipo endgame");
  const grid = ctx.content.tasks.filter((task) => ["Tablero", "Estadísticas"].includes(task.category));
  const materials = ctx.content.tasks.filter((task) => task.category === "Materiales");
  const finalBattles = ctx.content.tasks.filter((task) =>
    ["Dark Aeons", "Superjefes", "Penance"].includes(task.category),
  );
  return el("section", { class: "workspace" }, [
    heading("POSTGAME PROFESIONAL", "Preparación, equipo y victorias sin atajos", "Zanmato separado"),
    roadmap([
      "Capturas 1×",
      "Celestiales",
      "AP y tablero",
      "Arena 10×",
      "Armaduras",
      "Dark Aeons",
      "Nemesis",
      "Penance",
    ]),
    heading("ARMADURAS", "No existe una única armadura perfecta"),
    el(
      "div",
      { class: "grid two" },
      equipment.endgameArmors.map((armorInfo) =>
        el("article", { class: "card" }, [
          el("h3", { text: armorInfo.name }),
          el("p", { text: armorInfo.abilities }),
          el("p", { text: armorInfo.use }),
          el("p", { class: "muted", text: armorInfo.materials }),
          renderTaskList(
            armor.filter((task) => task.id === `armor-${armorInfo.id}`),
            ctx.selectors,
          ),
        ]),
      ),
    ),
    heading("TABLERO Y ESTADÍSTICAS", "Ruta razonable frente a maximización extrema"),
    renderTaskList(grid, ctx.selectors),
    heading("MATERIALES", "Cantidades exactas y método registrado"),
    renderTaskList(materials, ctx.selectors),
    heading("YOJIMBO", "Afinidad y Zanmato sin convertirlo en muleta"),
    el(
      "div",
      { class: "grid three" },
      Object.entries(yojimbo).map(([key, body]) =>
        el("article", { class: "card" }, [
          el("h3", { text: { affinity: "Afinidad", attacks: "Ataques", museum: "Criterio museo" }[key] || key }),
          el("p", { text: body }),
        ]),
      ),
    ),
    heading("SUPERBOSSES", "Fichas profesionales de combate"),
    el(
      "div",
      { class: "grid two" },
      bosses.professionalPlans.map((boss) => bossPlan(boss)),
    ),
    renderTaskList(finalBattles, ctx.selectors),
  ]);
}
function bossPlan(boss) {
  const entries = [
    ["Estadísticas", boss.stats],
    ["Equipo", boss.gear],
    ["Prioridades", boss.priority],
    ["Errores comunes", boss.mistakes],
    ["Alternativa", boss.alternative],
    ["Zanmato", boss.zanmato],
  ];
  return el("details", { class: "card" }, [
    el("summary", { text: boss.name }),
    el(
      "dl",
      {},
      entries.flatMap(([title, body]) => [el("dt", { text: title }), el("dd", { text: body })]),
    ),
  ]);
}
