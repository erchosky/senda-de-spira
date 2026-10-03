import { el, clear } from "../utils/dom.js";
import { formatDate } from "../utils/formatting.js";

export function renderHeader(container, content, progress) {
  const chapter = content.chapters.find((item) => item.n === progress.chapter) || content.chapters[0];
  clear(container, [
    el("div", { class: "opening-mark", "aria-hidden": "true", text: "S" }),
    el("div", {}, [
      el("p", { class: "eyebrow", text: "FINAL FANTASY X · NINTENDO SWITCH 2" }),
      el("h1", {}, ["Senda de Spira", el("em", { text: "Partida de Museo de Chosky" })]),
      el("p", {
        class: "lede",
        text: `${content.metadata.inventory.countedTasks} hitos verificables · ${content.fiends.length} especies · sin conexión y sin cuentas`,
      }),
    ]),
    el("div", { class: "header-controls" }, [
      el("label", {}, [
        "Zona actual",
        el(
          "select",
          { id: "chapter-select", name: "chapter", "data-action": "chapter-change", "aria-label": "Zona actual" },
          content.chapters.map((item) =>
            el("option", { value: item.n, selected: item.n === chapter.n, text: `${item.n}. ${item.name}` }),
          ),
        ),
      ]),
      el("label", {}, [
        "Tema",
        el("select", { id: "theme-select", "data-action": "theme-change", "aria-label": "Tema visual" }, [
          el("option", { value: "system", selected: progress.preferences.theme === "system", text: "Del sistema" }),
          el("option", { value: "dark", selected: progress.preferences.theme === "dark", text: "Oscuro" }),
          el("option", { value: "light", selected: progress.preferences.theme === "light", text: "Claro" }),
        ]),
      ]),
      el("div", { class: "save-indicator" }, [
        el("i", { "aria-hidden": "true" }),
        el("span", {
          text: progress.updatedAt ? `Guardado · ${formatDate(progress.updatedAt)}` : "Expediente local preparado",
        }),
      ]),
    ]),
  ]);
}
