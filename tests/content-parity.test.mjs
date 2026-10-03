import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const project = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = async (relative) => JSON.parse(await fs.readFile(path.join(project, relative), "utf8"));
const manifest = await read("data/data-manifest.json");
const groups = await Promise.all(manifest.taskFiles.map((file) => read(`data/${file}`)));
const tasks = groups.flat();
const taskById = new Map(tasks.map((task) => [task.id, task]));
const metadata = await read("data/metadata.json");
const parity = await read("data/parity-map.json");
const additions = await read("data/tasks/completion-audit.json");

test("la v10 conserva toda la base v9 y añade solo las 32 filas auditadas", () => {
  const v9Ids = Object.keys(parity.sourceTaskHashes);
  assert.equal(v9Ids.length, 615);
  for (const id of v9Ids) assert.ok(taskById.has(id), `Tarea v9 eliminada: ${id}`);
  assert.equal(additions.length, 32);
  assert.equal(tasks.length, 647);
  assert.equal(tasks.length, metadata.inventory.tasks);
  assert.equal(metadata.inventory.countedTasks, 640);
  assert.equal(metadata.inventory.nonCountedTasks, 7);
});

test("todos los IDs son únicos y las tareas conservan campos obligatorios", () => {
  assert.equal(new Set(tasks.map((task) => task.id)).size, tasks.length);
  for (const task of tasks) {
    assert.ok(task.id && task.title && task.description && task.category, task.id);
    assert.ok(task.whyNow && task.advanceWhen, task.id);
    assert.ok(Array.isArray(task.sources) && task.sources.length, task.id);
    assert.ok(Array.isArray(task.dependencies), task.id);
    assert.equal(task.defaultState, "pending");
    assert.equal(typeof task.countsForCompletion, "boolean");
    if (task.id.startsWith("route-")) assert.ok(Number.isFinite(task.order));
  }
});

test("las 31 altas jugables puntúan y Eternal Calm permanece opcional", () => {
  assert.equal(additions.filter((task) => task.countsForCompletion).length, 31);
  assert.equal(additions.filter((task) => !task.countsForCompletion).length, 1);
  assert.equal(taskById.get("eternal-calm-optional").museum, "optional");
});

test("los quince controles críticos tienen tarea explícita", () => {
  const criticalIds = [
    "besaid-destruction",
    "valefor-energy-blast",
    "kilika-destruction",
    "luca-tournament-win",
    "djose-destruction",
    "macalania-destruction",
    "primer-19",
    "primer-20",
    "primer-21",
    "primer-22",
    "bevelle-destruction",
    "magic-counter-buckler",
    "durren-register",
    "wantz",
    "crest-tidus",
    "geosgaeno-no-encounters",
    "omega-12-chest-perfect-run",
  ];
  for (const id of criticalIds) assert.ok(taskById.has(id), id);
  assert.equal(taskById.get("omega-12-chest-perfect-run").missableStatus, "permanent");
  assert.match(taskById.get("omega-12-chest-perfect-run").detail, /1\/240/);
  assert.match(taskById.get("omega-12-chest-perfect-run").detail, /99 Esferas Warp/);
});

const criticalChecks = [
  ["01 Besaid", ["besaid-destruction"]],
  ["02 turbo de Valefor", ["valefor-energy-blast"]],
  ["03 Kilika", ["kilika-destruction"]],
  ["04 torneo de Luca", ["luca-tournament-win"]],
  ["05 Djose", ["djose-destruction"]],
  ["06 Macalania", ["macalania-destruction"]],
  ["07 Primers XIX-XXI", ["primer-19", "primer-20", "primer-21"]],
  ["08 Primer XXII", ["primer-22"]],
  ["09 Bevelle", ["bevelle-destruction"]],
  ["10 Buckler con Magic Counter", ["magic-counter-buckler"]],
  ["11 Durren", ["durren-register"]],
  ["12 Wantz", ["wantz"]],
  ["13 Sun Crest", ["crest-tidus"]],
  ["14 Geosgaeno", ["geosgaeno-no-encounters"]],
  ["15 cofres Omega", ["omega-12-chest-perfect-run"]],
];
for (const [label, ids] of criticalChecks) {
  test(`control crítico ${label} conserva una ficha utilizable`, () => {
    for (const id of ids) {
      const task = taskById.get(id);
      assert.ok(task, id);
      assert.ok(task.title && task.description && task.sources.length, id);
      assert.ok(Number.isFinite(task.chapter) && Number.isFinite(task.order), id);
      assert.ok(task.missableStatus, id);
    }
  });
}

test("Bevelle, Yunalesca, Wantz y Omega respetan el orden y dependencias corregidos", () => {
  assert.ok(taskById.get("primer-22").order < taskById.get("bevelle-destruction").order);
  assert.deepEqual(taskById.get("route-save-after-yunalesca").dependencies, ["crest-tidus"]);
  assert.deepEqual(taskById.get("route-gagazet-wantz-check").dependencies, ["wantz"]);
  assert.ok(taskById.get("boss-ultima-weapon").dependencies.includes("omega-12-chest-perfect-run"));
  assert.equal(taskById.get("crest-tidus").missableStatus, "dark-aeon-blocked");
});

test("las diez pistas cactilio tienen ubicación individual y premio final", () => {
  const cactuars = Array.from({ length: 10 }, (_, index) => taskById.get(`cactuar-${index + 1}`));
  assert.ok(cactuars.every(Boolean));
  assert.equal(new Set(cactuars.map((task) => task.description)).size, 10);
  for (const token of ["Oasis", "noroeste", "20 %", "Alek", "tienda", "cofre", "remolino", "nave", "Flaile"])
    assert.ok(
      cactuars.some((task) => task.detail.includes(token)),
      token,
    );
  assert.match(cactuars[9].detail, /Esfera amiga/);
});

test("todas las dependencias existen y no forman ciclos", () => {
  const ids = new Set(tasks.map((task) => task.id));
  const graph = new Map(tasks.map((task) => [task.id, task.dependencies]));
  for (const dependencies of graph.values())
    for (const id of dependencies) assert.ok(ids.has(id), `Dependencia ausente: ${id}`);
  const visiting = new Set();
  const visited = new Set();
  function visit(id) {
    if (visiting.has(id)) throw new Error(`Ciclo detectado en ${id}`);
    if (visited.has(id)) return;
    visiting.add(id);
    for (const dependency of graph.get(id) || []) visit(dependency);
    visiting.delete(id);
    visited.add(id);
  }
  for (const id of ids) visit(id);
});

test("la nota Switch 2 ya no afirma paridad funcional falsa", async () => {
  const serialized = JSON.stringify(tasks);
  assert.ok(!serialized.includes("sin cambio jugable documentado para Switch 2"));
  assert.ok(serialized.includes("alta velocidad"));
  const sources = await read("data/sources.json");
  assert.ok(sources.some((source) => source.url.includes("nintendo.com") && source.url.includes("switch-2")));
});

test("auditoría editorial y cobertura reflejan la v10", async () => {
  const audit = await read("data/editorial-audit.json");
  const coverage = await read("data/coverage.json");
  assert.equal(audit.rows.length, metadata.inventory.editorialAuditRows);
  assert.equal(coverage.rows.length, metadata.inventory.sourceCoverageRows);
  assert.equal(audit.summary.actionableUnmatched, 0);
  assert.equal(audit.rows.filter((row) => !row.url || !row.exactSection || !row.result).length, 0);
  const omega = coverage.rows.find((row) => row.section === "Omega Ruins Chests");
  assert.equal(omega.taskId, "omega-12-chest-perfect-run");
  assert.notEqual(omega.taskId, "airship-9");
  for (const task of additions)
    assert.ok(
      audit.rows.some((row) => row.taskId === task.id && row.exactSection.startsWith("Auditoría final v10")),
      task.id,
    );
});

test("cada tarea declara un riesgo de salida válido y un título propio", () => {
  const risks = new Set(["none", "permanent", "one-shot", "dark-aeon", "decision", "recoverable"]);
  for (const task of tasks) {
    assert.ok(risks.has(task.exitRisk), `${task.id}: exitRisk ${task.exitRisk}`);
    assert.ok(!risks.has(task.description) && !risks.has(task.detail), `${task.id}: columnas desplazadas`);
  }
});

test("la guía por fases solo enlaza tareas, jefes y mapas existentes", async () => {
  const index = await read("data/walkthrough/index.json");
  for (const phase of index.deepPhases) {
    const guide = await read(`data/walkthrough/phase-${phase}.json`);
    const references = [
      ...(guide.sections || []).flatMap((section) => [
        ...(section.steps || []),
        ...(section.objectives || []).map((objective) => objective.linkTask).filter(Boolean),
      ]),
      ...(guide.bosses || []).map((boss) => boss.taskId).filter(Boolean),
    ];
    for (const id of references) assert.ok(taskById.has(id), `Fase ${phase}: ${id}`);
    for (const section of guide.sections || [])
      if (section.map)
        await assert.doesNotReject(fs.access(path.join(project, `assets/walkthrough/${section.map}.svg`)), section.map);
  }
});

test("cada creación de la Monster Arena tiene su tarea", async () => {
  const arena = await read("data/monster-arena.json");
  const creations = tasks.filter((task) => task.category.startsWith("Creaciones "));
  assert.equal(creations.length, arena.details.length);
  for (const [name] of arena.details)
    assert.ok(
      creations.some((task) => task.title === `Derrotar a ${name}`),
      name,
    );
});
