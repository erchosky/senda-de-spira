import { DEFAULT_ROUTE, ROUTES, SCHEMA_VERSION, TASK_STATES } from "../config.js";
import { isSafeId } from "./ids.js";

const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const plainObject = (value) =>
  value !== null &&
  typeof value === "object" &&
  !Array.isArray(value) &&
  Object.getPrototypeOf(value) === Object.prototype;

export function sanitizeProgress(raw, knownTaskIds, knownFiends) {
  if (!plainObject(raw)) throw new Error("La copia no contiene un objeto válido.");
  const statuses = {};
  for (const [id, state] of Object.entries(plainObject(raw.statuses) ? raw.statuses : {})) {
    if (knownTaskIds.has(id) && TASK_STATES.includes(state) && isSafeId(id)) statuses[id] = state;
  }
  const captures = {};
  for (const [name, value] of Object.entries(plainObject(raw.captures) ? raw.captures : {})) {
    if (knownFiends.has(name) && Number.isFinite(value)) captures[name] = Math.max(0, Math.min(10, Math.trunc(value)));
  }
  return {
    schemaVersion: SCHEMA_VERSION,
    statuses,
    captures,
    favorites: sanitizeIdList(raw.favorites, knownTaskIds),
    chapter: boundedInteger(raw.chapter, 1, 17, 1),
    notes: safeText(raw.notes, 12000),
    stats: safeText(raw.stats, 12000),
    gear: safeText(raw.gear, 12000),
    postponedNotes: sanitizeStringMap(raw.postponedNotes, knownTaskIds, 1500),
    filters: sanitizeFilters(raw.filters),
    preferences: sanitizePreferences(raw.preferences),
    lastRoute: safeRoute(raw.lastRoute),
    lastTaskId: knownTaskIds.has(raw.lastTaskId) ? raw.lastTaskId : "",
    history: sanitizeHistory(raw.history, knownTaskIds),
    lastBackup: safeDate(raw.lastBackup),
    updatedAt: safeDate(raw.updatedAt) || new Date().toISOString(),
  };
}

function sanitizeIdList(value, ids) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((id) => typeof id === "string" && ids.has(id) && isSafeId(id)))];
}

function sanitizeStringMap(value, ids, limit) {
  if (!plainObject(value)) return {};
  return Object.fromEntries(
    Object.entries(value)
      .filter(([id, text]) => ids.has(id) && typeof text === "string")
      .map(([id, text]) => [id, text.slice(0, limit)]),
  );
}

function sanitizeFilters(value) {
  const source = plainObject(value) ? value : {};
  return {
    query: safeText(source.query, 200),
    category: safeText(source.category, 120) || "Todas",
    state: TASK_STATES.includes(source.state) ? source.state : "all",
    warningsOnly: source.warningsOnly === true,
    favoritesOnly: source.favoritesOnly === true,
  };
}

function sanitizePreferences(value) {
  const source = plainObject(value) ? value : {};
  return {
    spoilerLevel: boundedInteger(source.spoilerLevel, 0, 2, 0),
    compact: source.compact === true,
    theme: ["system", "dark", "light"].includes(source.theme) ? source.theme : "system",
  };
}

const ROUTE_IDS = new Set(ROUTES.map(([id]) => id));
function safeRoute(value) {
  return ROUTE_IDS.has(value) ? value : DEFAULT_ROUTE;
}

function sanitizeHistory(value, ids) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item) => plainObject(item) && ids.has(item.id) && TASK_STATES.includes(item.state))
    .slice(0, 80)
    .map((item) => ({
      id: item.id,
      title: safeText(item.title, 300),
      state: item.state,
      previous: TASK_STATES.includes(item.previous) ? item.previous : "available",
      at: safeDate(item.at) || new Date().toISOString(),
    }));
}

function safeText(value, limit) {
  return typeof value === "string" ? value.slice(0, limit) : "";
}
function safeDate(value) {
  return typeof value === "string" && !Number.isNaN(Date.parse(value)) ? new Date(value).toISOString() : "";
}
function boundedInteger(value, minimum, maximum, fallback) {
  const number = Number(value);
  return Number.isInteger(number) && number >= minimum && number <= maximum ? number : fallback;
}

export function assertNoPrototypeKeys(value) {
  if (!plainObject(value)) return;
  for (const key of Object.keys(value)) {
    if (["__proto__", "prototype", "constructor"].includes(key) || !own(value, key))
      throw new Error("Clave no permitida.");
  }
}
