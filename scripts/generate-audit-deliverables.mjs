import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const reportDirectory = path.join(root, "INFORMES");
const coverage = JSON.parse(await fs.readFile(path.join(root, "data/coverage.json"), "utf8"));
const taskDirectory = path.join(root, "data/tasks");
const taskFiles = (await fs.readdir(taskDirectory)).filter((name) => name.endsWith(".json")).sort();
const taskLocations = new Map();

for (const file of taskFiles) {
  const tasks = JSON.parse(await fs.readFile(path.join(taskDirectory, file), "utf8"));
  for (const task of tasks) taskLocations.set(task.id, { file: `data/tasks/${file}`, task });
}

const headers = [
  "ID",
  "Categoría",
  "Zona o capítulo",
  "Contenido de la guía oficial",
  "Presencia en la guía personalizada",
  "Archivo personalizado donde aparece",
  "Sección o identificador",
  "Estado",
  "Gravedad",
  "Error detectado",
  "Corrección necesaria",
  "Corrección realizada",
  "Fuente de verificación",
  "Notas",
];

const rows = coverage.rows.map((row, index) => {
  const found = taskLocations.get(row.taskId);
  const complete = row.status === "cubierto";
  const notApplicable = ["incompatible", "optional"].includes(row.status);
  return [
    `COV-${String(index + 1).padStart(4, "0")}`,
    found?.task.category || "Referencia / compatibilidad",
    found ? `${found.task.chapter || "—"} · ${found.task.region || found.task.zone || row.section}` : row.section,
    row.element,
    complete ? "Sí" : notApplicable ? "No aplicable" : "No",
    found?.file || "—",
    row.taskId === "—" ? "—" : row.taskId,
    complete ? "Completo" : notApplicable ? "No aplicable" : "Ambiguo",
    complete ? "P3" : notApplicable ? "P3" : "P1",
    complete ? "Ninguno en la versión corregida" : row.decision,
    complete || notApplicable ? "Ninguna" : "Revisar correspondencia",
    complete ? "Cobertura consolidada en v10; sin cambio editorial en la segunda auditoría técnica" : row.decision,
    `${row.source}: ${row.url}${row.contrast ? ` · Contraste: ${row.contrast}` : ""}`,
    row.decision,
  ];
});

await fs.mkdir(reportDirectory, { recursive: true });
await fs.writeFile(
  path.join(reportDirectory, "MATRIZ_ORIGINAL_VS_CUSTOM.csv"),
  [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\n") + "\n",
);

const markdown = [
  "# Matriz original vs. guía personalizada",
  "",
  `Filas: ${rows.length}. Generada a partir de la matriz de cobertura consolidada de la entrega v10.`,
  "",
  "| " + headers.map(markdownCell).join(" | ") + " |",
  "|" + headers.map(() => "---").join("|") + "|",
  ...rows.map((row) => "| " + row.map(markdownCell).join(" | ") + " |"),
  "",
].join("\n");
await fs.writeFile(path.join(reportDirectory, "MATRIZ_ORIGINAL_VS_CUSTOM.md"), markdown);

function csvCell(value) {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

function markdownCell(value) {
  return String(value ?? "")
    .replaceAll("|", "\\|")
    .replaceAll("\n", " ");
}
