import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as guide from "../../app/guide-data.ts";
import { sourceCoverage, sourceCoverageSummary } from "../../app/source-coverage.ts";

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(project, "data");
const docsDir = path.join(project, "docs");
const auditPath = path.resolve(project, "../audit/editorial-route-v9.json");
const outputReports = path.resolve(project, "../outputs");

const categorySets = {
  "al-bhed-primers": new Set(["Diccionarios Al Bhed"]),
  "jecht-spheres": new Set(["Esferas de Jecht"]),
  aeons: new Set(["Eones", "Overdrives de eones"]),
  "celestial-weapons": new Set(["Armas celestiales", "Símbolos y emblemas"]),
  "monster-arena": new Set([
    "Arena",
    "Capturas",
    "Creaciones de zona",
    "Creaciones de especie",
    "Creaciones originales",
  ]),
  blitzball: new Set(["Blitzball"]),
  bosses: new Set(["Jefes", "Jefes opcionales", "Superjefes"]),
  "dark-aeons": new Set(["Dark Aeons", "Penance"]),
  equipment: new Set([
    "Equipo",
    "Equipo endgame",
    "Materiales",
    "Objetos únicos",
    "Objetos",
    "Objetos perdibles",
    "Recompensas",
  ]),
  farming: new Set(["Farmeo"]),
  "sphere-grid": new Set(["Tablero", "Estadísticas"]),
  minigames: new Set(["Minijuegos"]),
};

const sourceTaskKeys = [...new Set(guide.allTasks.flatMap((task) => Object.keys(task)))].sort();
const normalizeTask = (task) => ({
  ...task,
  description: task.detail,
  chapterId: task.chapter,
  countsForCompletion: task.counts !== false,
  missableStatus: missableStatus(task),
  warning: task.alert,
  dependencies: task.dependsOn || [],
  tags: [...new Set([task.category, task.phase, task.region, task.zone, task.alert].filter(Boolean))],
  defaultState: "pending",
});

function missableStatus(task) {
  if (task.alert === "PELIGRO: EÓN OSCURO" || task.exitRisk === "dark-aeon") return "dark-aeon-blocked";
  if (task.alert === "PERDIBLE" || task.exitRisk === "permanent" || task.exitRisk === "one-shot") return "permanent";
  if (task.recovery || task.importable) return "recoverable";
  if (task.alert === "BLOQUEADO TEMPORALMENTE") return "temporary";
  return "none";
}

function bucketFor(task) {
  if (task.id.startsWith("route-")) return "micro-route";
  for (const [name, categories] of Object.entries(categorySets)) {
    if (categories.has(task.category)) return name;
  }
  return task.chapter === 17 ? "postgame" : "story";
}

function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map((key) => [key, stable(value[key])]),
  );
}

function hash(value) {
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(stable(value)))
    .digest("hex");
}

function projectOriginalFields(task) {
  return Object.fromEntries(sourceTaskKeys.filter((key) => key in task).map((key) => [key, task[key]]));
}

function inventory(tasks) {
  const counted = tasks.filter((task) => task.counts !== false);
  const fiends = Object.values(guide.fiendZones).flat();
  return {
    tasks: tasks.length,
    countedTasks: counted.length,
    nonCountedTasks: tasks.length - counted.length,
    chapters: guide.chapters.length,
    zones: new Set(tasks.map((task) => task.zone).filter(Boolean)).size,
    subzones: new Set(tasks.map((task) => task.subzone).filter(Boolean)).size,
    microRouteSteps: tasks.filter((task) => task.id.startsWith("route-")).length,
    alBhedPrimers: tasks.filter((task) => task.category === "Diccionarios Al Bhed").length,
    jechtSpheres: tasks.filter((task) => task.category === "Esferas de Jecht").length,
    aeons: guide.aeons.length,
    celestialWeapons: guide.weapons.length,
    monsters: fiends.length,
    requiredCaptures: fiends.length * 10,
    areaCreations: guide.arenaCreations.zone.length,
    speciesCreations: guide.arenaCreations.species.length,
    originalCreations: guide.arenaCreations.original.length,
    darkAeonTasks: tasks.filter((task) => task.category === "Dark Aeons").length,
    bosses: tasks.filter((task) => ["Jefes", "Jefes opcionales", "Superjefes"].includes(task.category)).length,
    distinctSourceUrls: new Set(tasks.flatMap((task) => task.sources || [])).size,
    sourceLabels: guide.sources.length,
    warnings: tasks.filter((task) => task.alert).length,
    dependencies: tasks.reduce((total, task) => total + (task.dependsOn?.length || 0), 0),
    editorialAuditRows: 1734,
    sourceCoverageRows: sourceCoverage.length,
  };
}

async function writeJson(relative, value) {
  const destination = path.join(project, relative);
  await fs.mkdir(path.dirname(destination), { recursive: true });
  await fs.writeFile(destination, `${JSON.stringify(value, null, 2)}\n`);
}

await fs.mkdir(dataDir, { recursive: true });
await fs.mkdir(docsDir, { recursive: true });

const normalizedTasks = guide.allTasks.map(normalizeTask);
const buckets = Object.groupBy(normalizedTasks, bucketFor);
const taskFiles = Object.keys(buckets)
  .sort()
  .map((name) => `tasks/${name}.json`);
for (const [name, tasks] of Object.entries(buckets)) {
  await writeJson(`data/tasks/${name}.json`, tasks);
}

const catalogs = {
  chapters: guide.chapters,
  temples: guide.temples,
  characters: guide.characters,
  aeons: guide.aeons,
  weapons: guide.weapons,
  "monster-zones": guide.fiendZones,
  "monster-arena": {
    creations: guide.arenaCreations,
    details: guide.arenaCreationDetails,
  },
  bosses: {
    catalog: guide.bosses,
    professionalPlans: guide.professionalBossPlans,
  },
  blitzball: {
    sections: guide.blitzSections,
    professional: guide.blitzballProfessional,
  },
  equipment: {
    abilities: guide.abilities,
    endgameArmors: guide.endgameArmors,
  },
  farming: {
    routes: guide.farmingRoutes,
    statistics: guide.statFarm,
  },
  museum: {
    categories: guide.museumCategories,
    rules: guide.museumRules,
  },
  "airship-secrets": guide.airshipSecrets,
  "yojimbo-professional": guide.yojimboProfessional,
  sources: guide.sources.map(([label, url]) => ({ label, url })),
  coverage: {
    summary: sourceCoverageSummary,
    rows: sourceCoverage,
  },
};
for (const [name, value] of Object.entries(catalogs)) {
  await writeJson(`data/${name}.json`, value);
}

const audit = JSON.parse(await fs.readFile(auditPath, "utf8"));
await writeJson("data/editorial-audit.json", audit);

const beforeInventory = inventory(guide.allTasks);
const afterInventory = inventory(normalizedTasks);
const parity = {
  schemaVersion: 1,
  sourceTaskKeys,
  sourceTaskHashes: Object.fromEntries(guide.allTasks.map((task) => [task.id, hash(task)])),
  destinationOriginalFieldHashes: Object.fromEntries(
    normalizedTasks.map((task) => [task.id, hash(projectOriginalFields(task))]),
  ),
  taskIds: guide.allTasks.map((task) => task.id),
  warnings: Object.fromEntries(guide.allTasks.filter((task) => task.alert).map((task) => [task.id, task.alert])),
  dependencies: Object.fromEntries(
    guide.allTasks.filter((task) => task.dependsOn?.length).map((task) => [task.id, task.dependsOn]),
  ),
  sources: Object.fromEntries(guide.allTasks.map((task) => [task.id, task.sources || []])),
};
await writeJson("data/parity-map.json", parity);
await writeJson("data/metadata.json", {
  app: "Senda de Spira",
  edition: "Partida de Museo de Chosky",
  contentVersion: 9,
  schemaVersion: 4,
  generatedAt: "2026-07-23",
  inventory: afterInventory,
});
await writeJson("data/data-manifest.json", {
  taskFiles,
  catalogs: Object.keys(catalogs).map((name) => `${name}.json`),
  audit: "editorial-audit.json",
  parity: "parity-map.json",
});
await writeJson("docs/inventory-before.json", beforeInventory);
await writeJson("docs/inventory-after.json", afterInventory);

const reports = [
  "LEEME-v9.md",
  "Informe-editorial-v9.md",
  "Informe-pruebas-v9.md",
  "Inventario-tareas-anadidas-v9.md",
  "Tabla-editorial-final-v9.md",
];
await fs.mkdir(path.join(docsDir, "v9-reference"), { recursive: true });
for (const name of reports) {
  await fs.copyFile(path.join(outputReports, name), path.join(docsDir, "v9-reference", name));
}

process.stdout.write(`${JSON.stringify({ beforeInventory, afterInventory, taskFiles }, null, 2)}\n`);
