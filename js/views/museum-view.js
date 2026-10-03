import { el, heading } from "../utils/dom.js";
import { categoryTasks } from "./view-utils.js";

export async function render(ctx) {
  const { content, store, selectors } = ctx;
  const progress = store.getState();
  return el("section", { class: "workspace" }, [
    heading(
      "CRITERIO DE COMPLETITUD",
      "Un museo coherente, finito y auditable",
      `${content.museum.categories.length} categorías`,
    ),
    el(
      "div",
      { class: "grid three" },
      content.museum.rules.map((rule) =>
        el("article", { class: "card" }, [el("h3", { text: rule.title }), el("p", { text: rule.body })]),
      ),
    ),
    el("article", { class: "card alert" }, [
      el("strong", { text: "Fórmula: " }),
      "cada hito contabilizable vale una unidad; cada captura individual vale una unidad hasta diez por especie.",
    ]),
    el(
      "div",
      { class: "category-grid" },
      content.museum.categories.map((definition, index) => {
        const tasks = categoryTasks(definition, content);
        const total = definition.capture ? content.fiends.length * 10 : tasks.length;
        const done = definition.capture
          ? selectors.globalProgress().captured
          : tasks.filter((task) => progress.statuses[task.id] === "done").length;
        const cert = content.taskById.get(`cert-${index + 1}`);
        const canCert = total > 0 && done === total;
        return el("article", { class: "category-card" }, [
          el("header", {}, [
            el("span", { text: `${String(index + 1).padStart(2, "0")} · ${definition.name}` }),
            el("strong", { text: `${done}/${total}` }),
          ]),
          el("progress", {
            class: "progress-track",
            max: total || 1,
            value: done,
            "aria-label": `Progreso de ${definition.name}`,
          }),
          cert
            ? el("button", {
                "data-action": "certify",
                "data-task-id": cert.id,
                disabled: !canCert,
                text: progress.statuses[cert.id] === "done" ? "✓ Certificado" : "Certificar al completar",
              })
            : null,
        ]);
      }),
    ),
  ]);
}
