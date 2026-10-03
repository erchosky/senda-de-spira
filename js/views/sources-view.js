import { el, externalLink, heading } from "../utils/dom.js";
import { formatDate } from "../utils/formatting.js";

const PAGE_SIZE = 100;
let auditLimit = PAGE_SIZE;

export async function render(ctx) {
  const coverage = await ctx.loadCatalog("coverage");
  const audit = await ctx.loadCatalog("editorial-audit");
  const progress = ctx.store.getState();
  const auditRows = audit.rows.slice(0, auditLimit);
  return el("section", { class: "workspace" }, [
    heading("FUENTES, VERSIÓN Y SEGURIDAD", "Expediente verificable", `v${ctx.content.metadata.contentVersion}`),
    el(
      "div",
      { class: "source-list" },
      ctx.content.sources.map((source, index) =>
        el("a", { class: "source-link", href: source.url, target: "_blank", rel: "noopener noreferrer" }, [
          el("span", { text: String(index + 1).padStart(2, "0") }),
          el("strong", { text: source.label }),
          el("b", { text: "↗" }),
        ]),
      ),
    ),
    el("article", { class: "card gold" }, [
      el("p", { class: "eyebrow", text: "SWITCH 2 · CORTE 23 JUL 2026" }),
      el("h3", { text: "Contenido International/HD confirmado; paridad técnica total no afirmada" }),
      el("p", {
        text: "Nintendo confirma gráficos HD, música remasterizada, contenido International, alta velocidad y ausencia de encuentros. No publica una tabla completa frente a PC sobre fps, resolución, todos los boosters, autoguardado o controles.",
      }),
      el("p", {
        text: "Las partidas de Nintendo Switch y Nintendo Switch 2 no son compatibles. Esta guía cubre exclusivamente Final Fantasy X y no añade objetivos de FFX-2.",
      }),
    ]),
    backupCard(progress),
    coverageTable(coverage),
    auditTable(auditRows, audit),
    auditLimit < audit.rows.length
      ? el("button", {
          class: "primary",
          "data-action": "load-more",
          text: `Mostrar ${Math.min(PAGE_SIZE, audit.rows.length - auditLimit)} filas editoriales más`,
        })
      : null,
  ]);
}

function backupCard(progress) {
  return el("article", { class: "card" }, [
    el("p", { class: "eyebrow", text: "GUARDADO LOCAL Y PORTÁTIL" }),
    el("h3", { "data-last-backup": "", text: lastBackupText(progress) }),
    el("p", { text: "El progreso vive únicamente en este navegador. Exporta JSON para moverlo a otro dispositivo." }),
    el("p", {
      text: `${Object.keys(progress.statuses).length} estados, ${Object.keys(progress.captures).length} contadores y ${progress.history.length} cambios recientes.`,
    }),
    el("div", { class: "header-controls" }, [
      el("button", { class: "primary", "data-action": "export", text: "Descargar copia JSON" }),
      el("button", { "data-action": "import", text: "Restaurar copia JSON" }),
      el("button", { class: "danger", "data-action": "reset", text: "Reiniciar partida de museo" }),
      el("input", {
        id: "progress-file",
        type: "file",
        accept: "application/json,.json",
        hidden: true,
        "data-action": "import-file",
      }),
    ]),
  ]);
}

export function lastBackupText(progress) {
  return `Última copia: ${formatDate(progress.lastBackup)}`;
}

function coverageTable(coverage) {
  return el("details", { class: "card" }, [
    el("summary", {
      text: `Matriz de cobertura · ${coverage.summary.covered} cubiertos · ${coverage.summary.incompatible} exclusiones`,
    }),
    table(
      ["Fuente", "Sección", "Elemento", "Tarea", "Estado", "Decisión"],
      coverage.rows.map((row) => [
        row.source,
        row.section,
        row.element,
        `${row.taskId} · ${row.taskTitle}`,
        row.status,
        row.decision,
      ]),
    ),
  ]);
}

function auditTable(rows, audit) {
  return el("details", { class: "card", open: true }, [
    el("summary", { text: `Auditoría editorial final v10 · ${rows.length}/${audit.rows.length} filas mostradas` }),
    table(
      ["Fuente", "Elemento", "Sección exacta", "Tarea", "Resultado", "Motivo"],
      rows.map((row) => [
        row.source,
        row.sourceElement,
        externalLink(row.exactSection, row.url),
        row.taskId === "—" ? "—" : `${row.taskId} · ${row.taskTitle}`,
        row.result,
        row.exclusionReason || "—",
      ]),
    ),
  ]);
}

function table(headers, rows) {
  return el(
    "div",
    { class: "table-wrap" },
    el("table", {}, [
      el(
        "thead",
        {},
        el(
          "tr",
          {},
          headers.map((header) => el("th", { scope: "col", text: header })),
        ),
      ),
      el(
        "tbody",
        {},
        rows.map((row) =>
          el(
            "tr",
            {},
            row.map((cell) => el("td", {}, cell)),
          ),
        ),
      ),
    ]),
  );
}

export function loadMore() {
  auditLimit += PAGE_SIZE;
}
