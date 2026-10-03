import assert from "node:assert/strict";
import test from "node:test";
import { calculateProgress, clampCapture, effectiveTaskState } from "../js/services/progress-service.js";
import { migrateProgress } from "../js/state/migrations.js";
import { sanitizeProgress } from "../js/utils/validation.js";
import { createStorageService } from "../js/services/storage-service.js";
import { SCHEMA_VERSION } from "../js/config.js";

const tasks = [
  { id: "a", countsForCompletion: true, chapter: 1, availabilityChapter: 1, recommendedChapter: 1, dependencies: [] },
  {
    id: "b",
    countsForCompletion: true,
    chapter: 2,
    availabilityChapter: 2,
    recommendedChapter: 2,
    dependencies: ["a"],
  },
  { id: "c", countsForCompletion: false, chapter: 1, availabilityChapter: 1, recommendedChapter: 1, dependencies: [] },
];
const ids = new Set(tasks.map((task) => task.id));
const fiends = new Set(["Dingo"]);

test("porcentaje usa tareas puntuables y capturas reales", () => {
  const result = calculateProgress(tasks, ["Dingo"], { statuses: { a: "done" }, captures: { Dingo: 5 } });
  assert.deepEqual(result, {
    completedTasks: 1,
    countedTasks: 2,
    captured: 5,
    captureUnits: 10,
    totalUnits: 12,
    totalDone: 6,
    percent: 50,
  });
});

test("capturas quedan acotadas entre cero y diez", () => {
  assert.equal(clampCapture(-2), 0);
  assert.equal(clampCapture(12), 10);
  assert.equal(clampCapture(4.8), 4);
});

test("dependencias y capítulo calculan estados efectivos", () => {
  assert.equal(effectiveTaskState(tasks[1], { chapter: 1, statuses: {} }), "blocked");
  assert.equal(effectiveTaskState(tasks[1], { chapter: 2, statuses: { a: "done" } }), "recommended");
  assert.equal(effectiveTaskState(tasks[1], { chapter: 2, statuses: { a: "done", b: "done" } }), "done");
});

test("migración conserva estados heredados relevantes", () => {
  const migrated = migrateProgress({
    version: 3,
    statuses: { "dark-ixion": "done", "dark-magus": "done" },
    captures: {},
  });
  assert.equal(migrated.statuses["dark-ixion-2"], "done");
  assert.equal(migrated.statuses["dark-magus-cindy"], "done");
});

test("migración v5 incorpora favoritos, tema y memoria sin perder estados v4", () => {
  const migrated = migrateProgress({
    schemaVersion: 4,
    statuses: { a: "done" },
    filters: { query: "Besaid" },
    preferences: { spoilerLevel: 1 },
  });
  assert.equal(migrated.schemaVersion, SCHEMA_VERSION);
  assert.deepEqual(migrated.statuses, { a: "done" });
  assert.deepEqual(migrated.favorites, []);
  assert.equal(migrated.preferences.theme, "system");
  assert.equal(migrated.filters.query, "Besaid");
  assert.equal(migrated.filters.favoritesOnly, false);
  assert.equal(migrated.lastRoute, "dashboard");
});

test("importación descarta IDs desconocidos y valores corruptos", () => {
  const clean = sanitizeProgress(
    { statuses: { a: "done", unknown: "done", b: "__proto__" }, captures: { Dingo: 99, Unknown: 3 }, chapter: 99 },
    ids,
    fiends,
  );
  assert.deepEqual(clean.statuses, { a: "done" });
  assert.deepEqual(clean.captures, { Dingo: 10 });
  assert.equal(clean.chapter, 1);
});

test("favoritos, tema y última ruta se validan contra el contenido conocido", () => {
  const clean = sanitizeProgress(
    {
      favorites: ["a", "a", "unknown"],
      preferences: { theme: "light" },
      lastRoute: "route",
      lastTaskId: "a",
      filters: { favoritesOnly: true },
    },
    ids,
    fiends,
  );
  assert.deepEqual(clean.favorites, ["a"]);
  assert.equal(clean.preferences.theme, "light");
  assert.equal(clean.lastRoute, "route");
  assert.equal(clean.lastTaskId, "a");
  assert.equal(clean.filters.favoritesOnly, true);
});

test("la importación conserva hasta tres copias automáticas previas", () => {
  const previous = globalThis.localStorage;
  const memory = {};
  Object.defineProperties(memory, {
    getItem: { value: (key) => memory[key] || null },
    setItem: { value: (key, value) => (memory[key] = String(value)) },
    removeItem: { value: (key) => delete memory[key] },
  });
  globalThis.localStorage = memory;
  try {
    const storage = createStorageService({ tasks, fiends: ["Dingo"] });
    for (let index = 0; index < 5; index += 1) storage.backupBeforeImport({ index });
    assert.equal(Object.keys(memory).filter((key) => key.includes("-pre-import-")).length, 3);
  } finally {
    globalThis.localStorage = previous;
  }
});

test("archivo dañado se rechaza", () => {
  assert.throws(() => sanitizeProgress("no", ids, fiends));
});

function memoryStorage({ failWrites = false } = {}) {
  const memory = {};
  Object.defineProperties(memory, {
    getItem: { value: (key) => (key in memory ? memory[key] : null) },
    setItem: {
      value: (key, value) => {
        if (failWrites) throw new Error("QuotaExceededError");
        memory[key] = String(value);
      },
    },
    removeItem: { value: (key) => delete memory[key] },
  });
  return memory;
}

test("un guardado inmediato no lo pisa un guardado diferido anterior", async () => {
  const previous = globalThis.localStorage;
  const memory = memoryStorage();
  globalThis.localStorage = memory;
  try {
    const storage = createStorageService({ tasks, fiends: ["Dingo"] });
    storage.scheduleSave({ statuses: {}, notes: "borrador" });
    storage.saveNow({ statuses: { a: "done" }, notes: "borrador" });
    await new Promise((resolve) => setTimeout(resolve, 260));
    const saved = JSON.parse(memory["senda-spira-vanilla-v4"]);
    assert.deepEqual(saved.statuses, { a: "done" });
  } finally {
    globalThis.localStorage = previous;
  }
});

test("un almacenamiento lleno o bloqueado no rompe la aplicación", () => {
  const previous = globalThis.localStorage;
  const failing = memoryStorage({ failWrites: true });
  globalThis.localStorage = failing;
  try {
    let warned = 0;
    const storage = createStorageService({ tasks, fiends: ["Dingo"] }, { onWriteError: () => (warned += 1) });
    assert.equal(storage.saveNow({ statuses: {} }), false);
    assert.equal(warned, 1);
    assert.doesNotThrow(() => storage.load());
  } finally {
    globalThis.localStorage = previous;
  }
});

test("todas las secciones, incluidas Paso a paso y Perdibles, se recuerdan como última ruta", () => {
  for (const route of ["steps", "missables", "sources"])
    assert.equal(sanitizeProgress({ lastRoute: route }, ids, fiends).lastRoute, route);
  assert.equal(sanitizeProgress({ lastRoute: "javascript:alert(1)" }, ids, fiends).lastRoute, "dashboard");
});
