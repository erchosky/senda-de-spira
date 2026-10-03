import { el, heading } from "../utils/dom.js";
import { catalogCard, renderTaskList } from "./view-utils.js";

const GROUPS = [
  "Diccionarios Al Bhed",
  "Esferas de Jecht",
  "Eones",
  "Overdrives de eones",
  "Overdrives",
  "Ronso Rages",
  "Armas celestiales",
  "Símbolos y emblemas",
  "Minijuegos",
  "Recompensas",
  "Objetos únicos",
  "Objetos perdibles",
];

export async function render(ctx) {
  const [temples, weapons, aeons] = await Promise.all([
    ctx.loadCatalog("temples"),
    ctx.loadCatalog("weapons"),
    ctx.loadCatalog("aeons"),
  ]);
  return el("section", { class: "workspace" }, [
    heading("CONSULTA LIBRE", "Colecciones y recompensas permanentes", "Contenido completo de FFX"),
    el("article", { class: "card" }, [
      el("strong", { text: "La ruta cronológica decide cuándo hacerlo. " }),
      "Esta biblioteca conserva instrucciones, relaciones y fuentes para auditar cada colección.",
    ]),
    collection(
      "Templos y Esferas de Destrucción",
      el(
        "div",
        { class: "catalog-grid" },
        temples.map((temple) =>
          catalogCard(temple.name, `TESORO · ${temple.treasure}`, [
            el("p", { text: temple.return }),
            el(
              "ol",
              {},
              temple.steps.map((step) => el("li", { text: step })),
            ),
          ]),
        ),
      ),
    ),
    collection(
      "Armas celestiales completas",
      el(
        "div",
        { class: "catalog-grid" },
        weapons.map((weapon) => {
          const ids = [
            `weapon-${weapon.id}`,
            `crest-${weapon.id}`,
            `sigil-${weapon.id}`,
            `upgrade1-${weapon.id}`,
            `upgrade2-${weapon.id}`,
          ];
          return catalogCard(weapon.name, weapon.owner, [
            el("p", { text: weapon.get }),
            el("p", { text: weapon.relics }),
            renderTaskList(
              ctx.content.tasks.filter((task) => ids.includes(task.id)),
              ctx.selectors,
            ),
          ]);
        }),
      ),
    ),
    collection(
      "Eones: obtención, función y bloqueo",
      el(
        "div",
        { class: "catalog-grid" },
        aeons.map((aeon) =>
          catalogCard(aeon.name, aeon.overdrive, [
            el("p", {}, [el("strong", { text: "Obtención: " }), aeon.get]),
            el("p", {}, [el("strong", { text: "Uso: " }), aeon.use]),
            el("p", {}, [el("strong", { text: "Bloqueo: " }), aeon.block]),
          ]),
        ),
      ),
    ),
    ...GROUPS.map((group) => {
      const tasks = ctx.content.tasks.filter((task) => task.category === group);
      return tasks.length
        ? collection(
            `${group} · ${tasks.filter((task) => ctx.store.getState().statuses[task.id] === "done").length}/${tasks.length}`,
            renderTaskList(tasks, ctx.selectors),
          )
        : null;
    }),
  ]);
}

function collection(title, body) {
  return el("details", { class: "card" }, [el("summary", { text: title }), el("div", { class: "stack" }, body)]);
}
